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
                const order = await this.prisma.order.findUnique({
                    where: { id: BigInt(ev.orderId) },
                    include: { billing: true, customer: true },
                });
                const recipient = order?.billing?.email || order?.customer?.email;
                if (!recipient)
                    return;
                await this.emailService.sendReceiptEmail({
                    to: recipient,
                    customerName: order.billing?.legalName || order.customer?.name || 'Cliente',
                    orderNumber: order.number,
                    receiptType: ev.receiptType,
                    fullNumber: ev.fullNumber,
                    total: ev.total,
                    currency: order.currency,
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