import { Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  STOCK_RESERVATION_PORT,
  StockReservationPort,
} from '../../../inventory/application/ports/outbound/stock-reservation.port';
import {
  PAYMENT_GATEWAY_PORT,
  PaymentGatewayPort,
} from '../ports/payment-gateway.port';
import { PaymentResponseDto } from '../../presentation/dto/payments.dto';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { OrderState } from '../../../orders/domain/enums/order-status.enum';
import { OrderStateMachine } from '../../../orders/domain/states/order-state-machine';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(STOCK_RESERVATION_PORT)
    private readonly stockReservationPort: StockReservationPort,
    @Inject(PAYMENT_GATEWAY_PORT)
    private readonly paymentGateway: PaymentGatewayPort,
    private readonly eventBus: DomainEventBus,
  ) {}

  async reconcilePayment(
    paymentIntentId: string,
    stripeAmount: number,
    chargeId?: string,
    cardBrand?: string,
    cardLast4?: string,
  ): Promise<void> {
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
    OrderStateMachine.assertCanTransition(order.status as OrderState, OrderState.CONFIRMADO);
    const expectedCents = Math.round(Number(order.total) * 100);

    if (stripeAmount < expectedCents) {
      this.logger.error(
        `Discrepancy: Received amount ${stripeAmount} is less than order ${order.number} total ${expectedCents}`,
      );
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          errorCode: 'AMOUNT_MISMATCH',
          errorMessage: `Expected ${expectedCents} but received ${stripeAmount}`,
        },
      });
      return;
    }

    await this.prisma.$transaction(
      async (tx) => {
        // 1. Lock order row
        await tx.$executeRaw`
          SELECT * FROM pedidos WHERE id = ${order.id}::bigint FOR UPDATE
        `;

        // 2. Mark payment as PAGADO (so validar_confirmacion_pedido trigger will see sum(monto) = total)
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

        // 3. Confirm order (Trigger validates gross detail sum = subtotal, discounts <= total discount, paid = total, and active reservations exist)
        await tx.order.update({
          where: { id: order.id },
          data: { status: 'CONFIRMADO' },
        });

        // 4. Consume stock reservations (trigger requires order to be CONFIRMADO)
        for (const detail of order.details) {
          await this.stockReservationPort.consume(order.id, detail.productId, tx);
        }

        // 5. Record order event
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
      },
      {
        timeout: 15000,
      },
    );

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

  async handlePaymentFailed(
    paymentIntentId: string,
    errorCode?: string,
    errorMessage?: string,
  ): Promise<void> {
    const payment = await this.prisma.payment.findUnique({
      where: { stripePaymentIntentId: paymentIntentId },
    });

    if (!payment) return;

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

  async handlePaymentCanceled(paymentIntentId: string): Promise<void> {
    const payment = await this.prisma.payment.findUnique({
      where: { stripePaymentIntentId: paymentIntentId },
      include: { order: { include: { details: true } } },
    });

    if (!payment) return;

    await this.prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: 'CANCELADO' },
      });

      for (const detail of payment.order.details) {
        try {
          await this.stockReservationPort.release(payment.order.id, detail.productId, tx);
        } catch {
          // Ignore if already released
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

  async requestRefund(paymentId: bigint, amount: number, reason?: string): Promise<void> {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: true,
        refunds: { where: { status: { not: 'FALLIDO' } } },
      },
    });

    if (!payment) {
      throw new EntityNotFoundException('Payment', paymentId.toString());
    }

    if (payment.status !== 'PAGADO') {
      throw new BusinessRuleViolationException('Only PAGADO payments can be refunded');
    }

    const currentRefunded = payment.refunds.reduce((acc, r) => acc + Number(r.amount), 0);
    const maxRefundable = Number(payment.amount) - currentRefunded;

    if (amount > maxRefundable) {
      throw new BusinessRuleViolationException(
        `Refund amount ${amount} exceeds refundable balance of ${maxRefundable}`,
      );
    }

    const idempotencyKey = randomUUID();
    const amountInMinorUnits = Math.round(amount * 100);

    const stripeRefundId = await this.paymentGateway.createRefund(
      payment.stripePaymentIntentId!,
      amountInMinorUnits,
      reason,
    );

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

  async confirmCheckoutSession(sessionId: string, fallbackOrderId?: string) {
    if (!sessionId) {
      throw new BusinessRuleViolationException('sessionId es obligatorio para confirmar el pago.');
    }

    const session = await this.paymentGateway.retrieveCheckoutSession(sessionId);
    if (session.paymentStatus !== 'paid') {
      throw new BusinessRuleViolationException(
        `El pago en Stripe aún no figura como completado (estado: ${session.paymentStatus}).`,
      );
    }

    const orderIdStr = session.orderId || fallbackOrderId;
    if (!orderIdStr) {
      throw new BusinessRuleViolationException('No se pudo identificar el pedido asociado a la sesión de Stripe.');
    }

    const orderId = BigInt(orderIdStr);
    const payment = await this.prisma.payment.findFirst({
      where: { orderId },
      orderBy: { id: 'desc' },
    });

    if (!payment) {
      throw new EntityNotFoundException('Payment', orderIdStr);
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

  async getPayment(paymentId: bigint): Promise<PaymentResponseDto> {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new EntityNotFoundException('Payment', paymentId.toString());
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
}
