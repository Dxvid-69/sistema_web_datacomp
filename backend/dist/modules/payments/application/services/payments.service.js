"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const stock_reservation_port_1 = require("../../../inventory/application/ports/outbound/stock-reservation.port");
const payment_gateway_port_1 = require("../ports/payment-gateway.port");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const order_status_enum_1 = require("../../../orders/domain/enums/order-status.enum");
const order_state_machine_1 = require("../../../orders/domain/states/order-state-machine");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    prisma;
    stockReservationPort;
    paymentGateway;
    eventBus;
    logger = new common_1.Logger(PaymentsService_1.name);
    constructor(prisma, stockReservationPort, paymentGateway, eventBus) {
        this.prisma = prisma;
        this.stockReservationPort = stockReservationPort;
        this.paymentGateway = paymentGateway;
        this.eventBus = eventBus;
    }
    async reconcilePayment(paymentIntentId, stripeAmount, chargeId, cardBrand, cardLast4) {
        const payment = await this.prisma.payment.findUnique({
            where: { stripePaymentIntentId: paymentIntentId },
            include: {
                order: {
                    include: { details: true },
                },
            },
        });
        if (!payment) {
            this.logger.warn(`No payment record found for Stripe PaymentIntent: ${paymentIntentId}`);
            return;
        }
        if (payment.status === 'PAGADO') {
            this.logger.log(`Payment ${payment.id} is already reconciled and PAGADO.`);
            return;
        }
        const order = payment.order;
        order_state_machine_1.OrderStateMachine.assertCanTransition(order.status, order_status_enum_1.OrderState.CONFIRMADO);
        const expectedCents = Math.round(Number(order.total) * 100);
        if (stripeAmount < expectedCents) {
            this.logger.error(`Discrepancy: Received amount ${stripeAmount} is less than order ${order.number} total ${expectedCents}`);
            await this.prisma.payment.update({
                where: { id: payment.id },
                data: {
                    errorCode: 'AMOUNT_MISMATCH',
                    errorMessage: `Expected ${expectedCents} but received ${stripeAmount}`,
                },
            });
            return;
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.$executeRaw `
          SELECT * FROM pedidos WHERE id = ${order.id}::bigint FOR UPDATE
        `;
            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    status: 'PAGADO',
                    stripeChargeId: chargeId,
                    cardBrand,
                    cardLast4,
                    paidAt: new Date(),
                },
            });
            await tx.order.update({
                where: { id: order.id },
                data: { status: 'CONFIRMADO' },
            });
            for (const detail of order.details) {
                await this.stockReservationPort.consume(order.id, detail.productId, tx);
            }
            await tx.orderEvent.create({
                data: {
                    orderId: order.id,
                    origin: 'SISTEMA',
                    eventType: 'PAGO',
                    stateBefore: order.status,
                    stateNew: 'CONFIRMADO',
                    description: `Pago con tarjeta confirmado vía Stripe (Intent: ${paymentIntentId})`,
                },
            });
        }, {
            timeout: 15000,
        });
        this.eventBus.publish('order.paid', {
            orderId: order.id.toString(),
            orderNumber: order.number,
            customerId: order.customerId ? order.customerId.toString() : undefined,
            paymentIntentId,
            amountCents: stripeAmount,
            cardBrand,
            cardLast4,
        });
        this.logger.log(`Successfully reconciled and confirmed Order ${order.number}`);
    }
    async handlePaymentFailed(paymentIntentId, errorCode, errorMessage) {
        const payment = await this.prisma.payment.findUnique({
            where: { stripePaymentIntentId: paymentIntentId },
        });
        if (!payment)
            return;
        await this.prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: 'FALLIDO',
                errorCode: errorCode || 'PAYMENT_FAILED',
                errorMessage: errorMessage || 'Transaction was declined or failed',
            },
        });
        this.logger.warn(`Marked payment ${payment.id} as FALLIDO: ${errorMessage}`);
    }
    async handlePaymentCanceled(paymentIntentId) {
        const payment = await this.prisma.payment.findUnique({
            where: { stripePaymentIntentId: paymentIntentId },
            include: { order: { include: { details: true } } },
        });
        if (!payment)
            return;
        await this.prisma.$transaction(async (tx) => {
            await tx.payment.update({
                where: { id: payment.id },
                data: { status: 'CANCELADO' },
            });
            for (const detail of payment.order.details) {
                try {
                    await this.stockReservationPort.release(payment.order.id, detail.productId, tx);
                }
                catch {
                }
            }
            await tx.order.update({
                where: { id: payment.order.id },
                data: { status: 'CANCELADO' },
            });
            await tx.orderEvent.create({
                data: {
                    orderId: payment.order.id,
                    origin: 'SISTEMA',
                    eventType: 'PAGO',
                    stateBefore: payment.order.status,
                    stateNew: 'CANCELADO',
                    description: 'Intención de pago cancelada por Stripe',
                },
            });
        });
        this.logger.log(`Canceled payment and released reservations for Order ${payment.order.number}`);
    }
    async requestRefund(paymentId, amount, reason) {
        const payment = await this.prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                order: true,
                refunds: { where: { status: { not: 'FALLIDO' } } },
            },
        });
        if (!payment) {
            throw new domain_exception_1.EntityNotFoundException('Payment', paymentId.toString());
        }
        if (payment.status !== 'PAGADO') {
            throw new domain_exception_1.BusinessRuleViolationException('Only PAGADO payments can be refunded');
        }
        const currentRefunded = payment.refunds.reduce((acc, r) => acc + Number(r.amount), 0);
        const maxRefundable = Number(payment.amount) - currentRefunded;
        if (amount > maxRefundable) {
            throw new domain_exception_1.BusinessRuleViolationException(`Refund amount ${amount} exceeds refundable balance of ${maxRefundable}`);
        }
        const idempotencyKey = (0, crypto_1.randomUUID)();
        const amountInMinorUnits = Math.round(amount * 100);
        const stripeRefundId = await this.paymentGateway.createRefund(payment.stripePaymentIntentId, amountInMinorUnits, reason);
        await this.prisma.$transaction(async (tx) => {
            await tx.refund.create({
                data: {
                    paymentId: payment.id,
                    amount,
                    status: 'EXITOSO',
                    stripeRefundId,
                    idempotencyKey,
                    reason,
                },
            });
            const newTotalRefunded = currentRefunded + amount;
            if (newTotalRefunded >= Number(payment.amount)) {
                await tx.payment.update({
                    where: { id: payment.id },
                    data: {
                        status: 'REEMBOLSADO',
                        refundedAt: new Date(),
                    },
                });
            }
            await tx.orderEvent.create({
                data: {
                    orderId: payment.order.id,
                    origin: 'ADMIN',
                    eventType: 'PAGO',
                    stateNew: payment.order.status,
                    description: `Reembolso procesado por S/ ${amount}. Motivo: ${reason || 'N/A'}`,
                },
            });
        });
        this.logger.log(`Processed refund of S/ ${amount} for Payment ${payment.id}`);
    }
    async listPayments() {
        const rows = await this.prisma.payment.findMany({
            include: {
                order: { select: { id: true, number: true, customer: { select: { name: true } } } },
                refunds: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 200,
        });
        return rows.map((p) => ({
            id: p.id.toString(),
            orderId: p.orderId.toString(),
            orderNumber: p.order?.number,
            customerName: p.order?.customer?.name ?? 'Cliente',
            amount: p.amount.toString(),
            currency: p.currency,
            status: p.status,
            stripePaymentIntentId: p.stripePaymentIntentId,
            stripeStatus: p.stripeStatus,
            stripeChargeId: p.stripeChargeId,
            stripeLivemode: p.stripeLivemode,
            cardBrand: p.cardBrand,
            cardLast4: p.cardLast4,
            errorCode: p.errorCode,
            errorMessage: p.errorMessage,
            paidAt: p.paidAt?.toISOString() ?? null,
            refundedAt: p.refundedAt?.toISOString() ?? null,
            createdAt: p.createdAt.toISOString(),
            refundsCount: p.refunds.length,
        }));
    }
    async listPaymentEvents() {
        const events = await this.prisma.paymentEvent.findMany({
            orderBy: { receivedAt: 'desc' },
            take: 200,
        });
        return events.map((e) => ({
            id: e.id.toString(),
            paymentId: e.paymentId?.toString() ?? null,
            providerEventId: e.providerEventId,
            eventType: e.eventType,
            content: e.content,
            processed: e.processed,
            receivedAt: e.receivedAt.toISOString(),
            processedAt: e.processedAt?.toISOString() ?? null,
            errorMessage: e.errorMessage,
        }));
    }
    async checkStripeStatus() {
        return this.paymentGateway.checkConnectivity();
    }
    async confirmCheckoutSession(sessionId, fallbackOrderId) {
        if (!sessionId) {
            throw new domain_exception_1.BusinessRuleViolationException('sessionId es obligatorio para confirmar el pago.');
        }
        const session = await this.paymentGateway.retrieveCheckoutSession(sessionId);
        if (session.paymentStatus !== 'paid') {
            throw new domain_exception_1.BusinessRuleViolationException(`El pago en Stripe aún no figura como completado (estado: ${session.paymentStatus}).`);
        }
        const orderIdStr = session.orderId || fallbackOrderId;
        if (!orderIdStr) {
            throw new domain_exception_1.BusinessRuleViolationException('No se pudo identificar el pedido asociado a la sesión de Stripe.');
        }
        const orderId = BigInt(orderIdStr);
        const payment = await this.prisma.payment.findFirst({
            where: { orderId },
            orderBy: { id: 'desc' },
        });
        if (!payment) {
            throw new domain_exception_1.EntityNotFoundException('Payment', orderIdStr);
        }
        const intentId = session.paymentIntentId || payment.stripePaymentIntentId;
        if (session.paymentIntentId && payment.stripePaymentIntentId !== session.paymentIntentId) {
            await this.prisma.payment.update({
                where: { id: payment.id },
                data: { stripePaymentIntentId: session.paymentIntentId },
            });
        }
        if (intentId) {
            await this.reconcilePayment(intentId, session.amountTotal, sessionId, 'card');
        }
        const updatedOrder = await this.prisma.order.findUnique({ where: { id: orderId } });
        return {
            confirmed: true,
            orderId: orderId.toString(),
            orderNumber: updatedOrder?.number,
            status: updatedOrder?.status || 'CONFIRMADO',
            sessionId,
        };
    }
    async getPayment(paymentId) {
        const payment = await this.prisma.payment.findUnique({
            where: { id: paymentId },
        });
        if (!payment) {
            throw new domain_exception_1.EntityNotFoundException('Payment', paymentId.toString());
        }
        return {
            id: payment.id.toString(),
            orderId: payment.orderId.toString(),
            amount: payment.amount.toString(),
            currency: payment.currency,
            status: payment.status,
            cardBrand: payment.cardBrand ?? undefined,
            cardLast4: payment.cardLast4 ?? undefined,
            paidAt: payment.paidAt ?? undefined,
            createdAt: payment.createdAt,
        };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(stock_reservation_port_1.STOCK_RESERVATION_PORT)),
    __param(2, (0, common_1.Inject)(payment_gateway_port_1.PAYMENT_GATEWAY_PORT)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object, Object, domain_event_bus_service_1.DomainEventBus])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map