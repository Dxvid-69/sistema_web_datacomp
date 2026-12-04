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
var DomainAuditListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainAuditListener = void 0;
const common_1 = require("@nestjs/common");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const audit_service_1 = require("../services/audit.service");
let DomainAuditListener = DomainAuditListener_1 = class DomainAuditListener {
    eventBus;
    auditService;
    logger = new common_1.Logger(DomainAuditListener_1.name);
    constructor(eventBus, auditService) {
        this.eventBus = eventBus;
        this.auditService = auditService;
    }
    onModuleInit() {
        this.eventBus.subscribe('receipt.issued', async (ev) => {
            await this.safeAudit('comprobantes', BigInt(ev.receiptId), 'EMITIR', undefined, ev);
        });
        this.eventBus.subscribe('order.paid', async (ev) => {
            await this.safeAudit('pedidos', BigInt(ev.orderId), 'PAGO_CONFIRMADO', undefined, ev);
        });
        this.eventBus.subscribe('stock.low', async (ev) => {
            await this.safeAudit('inventarios', BigInt(ev.productId), 'ALERTA_STOCK_BAJO', undefined, ev);
        });
        this.eventBus.subscribe('shipping.status_changed', async (ev) => {
            await this.safeAudit('envios', BigInt(ev.orderId), 'CAMBIO_ESTADO', { status: ev.previousStatus }, { status: ev.newStatus, deliveryMethod: ev.deliveryMethod }, ev.userId ? BigInt(ev.userId) : undefined);
        });
    }
    async safeAudit(entity, entityId, action, before, after, userId) {
        try {
            await this.auditService.log(entity, entityId, action, before, after, userId);
        }
        catch (err) {
            this.logger.warn(`No se pudo registrar auditoría automática (${entity}/${action}): ${err?.message}`);
        }
    }
};
exports.DomainAuditListener = DomainAuditListener;
exports.DomainAuditListener = DomainAuditListener = DomainAuditListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [domain_event_bus_service_1.DomainEventBus,
        audit_service_1.AuditService])
], DomainAuditListener);
//# sourceMappingURL=domain-audit.listener.js.map