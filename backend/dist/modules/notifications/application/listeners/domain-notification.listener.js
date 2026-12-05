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
var DomainNotificationListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainNotificationListener = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const notifications_service_1 = require("../services/notifications.service");
const email_service_1 = require("../services/email.service");
let DomainNotificationListener = DomainNotificationListener_1 = class DomainNotificationListener {
    eventBus;
    notificationsService;
    emailService;
    prisma;
    logger = new common_1.Logger(DomainNotificationListener_1.name);
    constructor(eventBus, notificationsService, emailService, prisma) {
        this.eventBus = eventBus;
        this.notificationsService = notificationsService;
        this.emailService = emailService;
        this.prisma = prisma;
    }
    onModuleInit() {
        this.eventBus.subscribe('order.created', async (ev) => {
            if (!ev.customerId)
                return;
            await this.safeNotify('INTERNA', `Pedido ${ev.orderNumber} registrado`, `Tu pedido ${ev.orderNumber} por S/ ${ev.total} (${ev.deliveryMethod}) fue registrado y espera confirmación de pago.`, BigInt(ev.customerId));
        });
        this.eventBus.subscribe('order.paid', async (ev) => {
            if (!ev.customerId)
                return;
            const amount = (ev.amountCents / 100).toFixed(2);
            await this.safeNotify('INTERNA', `Pago confirmado — Pedido ${ev.orderNumber}`, `Recibimos tu pago de S/ ${amount} para el pedido ${ev.orderNumber}. Ya estamos preparando tu orden.`, BigInt(ev.customerId));
        });
        this.eventBus.subscribe('stock.low', async (ev) => {
            await this.safeNotify('INTERNA', `Alerta de stock bajo: ${ev.sku}`, `El producto "${ev.productName}" (SKU: ${ev.sku}) tiene ${ev.stock} unidades disponibles (mínimo configurado: ${ev.minimumStock}).`);
        });
        this.eventBus.subscribe('receipt.issued', async (ev) => {
            if (!this.emailService.isConfigured())
                return;
            try {
                const [order, storeSetting] = await Promise.all([
                    this.prisma.order.findUnique({
                        where: { id: BigInt(ev.orderId) },
                        include: {
                            billing: true,
                            customer: true,
                            shipping: true,
                            details: { orderBy: { id: 'asc' } },
                            payments: { orderBy: { createdAt: 'desc' }, take: 1 },
                            receipts: { where: { id: BigInt(ev.receiptId) }, include: { series: true } },
                        },
                    }),
                    this.prisma.storeSetting.findUnique({ where: { id: 1 } }),
                ]);
                const recipient = order?.billing?.email || order?.customer?.email;
                if (!recipient || !order)
                    return;
                const receipt = order.receipts[0];
                const payment = order.payments[0];
                const paymentMethod = payment?.cardBrand
                    ? `Tarjeta ${payment.cardBrand.toUpperCase()}`
                    : 'Pago en Línea';
                const shippingAddress = order.shipping
                    ? [
                        order.shipping.destinationAddress,
                        order.shipping.destinationDistrict,
                        order.shipping.destinationProvince,
                        order.shipping.destinationDepartment,
                    ]
                        .filter(Boolean)
                        .join(', ')
                    : undefined;
                await this.emailService.sendReceiptEmail({
                    to: recipient,
                    receipt: {
                        fullNumber: ev.fullNumber,
                        seriesCode: receipt?.series?.series || (ev.receiptType === 'FACTURA' ? 'F001' : 'B001'),
                        number: Number(receipt?.number || 1),
                        receiptType: ev.receiptType,
                        orderNumber: order.number,
                        issuerName: storeSetting?.businessName || storeSetting?.name || 'DATACOMP PERU S.A.C.',
                        issuerRuc: storeSetting?.ruc || '20601248911',
                        issuerAddress: storeSetting?.address || undefined,
                        issuerPhone: storeSetting?.phone || undefined,
                        issuerEmail: storeSetting?.contactEmail || undefined,
                        customerName: order.billing?.legalName || order.customer?.name || 'Cliente',
                        customerDocumentType: order.billing?.documentType,
                        customerDocument: order.billing?.documentNumber,
                        customerAddress: order.billing?.taxAddress || shippingAddress,
                        paymentMethod,
                        issuedAt: receipt?.issuedAt || order.createdAt,
                        currency: order.currency,
                        subtotal: Number(order.subtotal),
                        discount: Number(order.discount),
                        tax: Number(order.tax),
                        total: Number(ev.total),
                        status: receipt?.status || 'EMITIDO',
                        items: order.details.map((d) => {
                            const itemTotal = Number(d.total);
                            return {
                                description: d.productName,
                                unitMeasure: 'UND',
                                quantity: d.quantity,
                                unitPrice: Number(d.unitPrice),
                                subtotal: Number((itemTotal / 1.18).toFixed(2)),
                                total: itemTotal,
                            };
                        }),
                    },
                });
            }
            catch (err) {
                this.logger.warn(`No se pudo enviar correo de comprobante ${ev.fullNumber}: ${err?.message || err}`);
            }
        });
    }
    async safeNotify(channel, title, message, customerId, userId) {
        try {
            await this.notificationsService.sendNotification(channel, title, message, customerId, userId);
        }
        catch (err) {
            this.logger.warn(`No se pudo crear notificación automática ("${title}"): ${err?.message}`);
        }
    }
};
exports.DomainNotificationListener = DomainNotificationListener;
exports.DomainNotificationListener = DomainNotificationListener = DomainNotificationListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [domain_event_bus_service_1.DomainEventBus,
        notifications_service_1.NotificationsService,
        email_service_1.EmailService,
        prisma_service_1.PrismaService])
], DomainNotificationListener);
//# sourceMappingURL=domain-notification.listener.js.map