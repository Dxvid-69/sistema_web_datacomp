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
var BillingOrderListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingOrderListener = void 0;
const common_1 = require("@nestjs/common");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
const billing_service_1 = require("../services/billing.service");
let BillingOrderListener = BillingOrderListener_1 = class BillingOrderListener {
    eventBus;
    billingService;
    logger = new common_1.Logger(BillingOrderListener_1.name);
    constructor(eventBus, billingService) {
        this.eventBus = eventBus;
        this.billingService = billingService;
    }
    onModuleInit() {
        this.eventBus.subscribe('order.paid', async (ev) => {
            try {
                const receipt = await this.billingService.issueReceipt({ orderId: ev.orderId });
                this.logger.log(`Comprobante ${receipt.fullNumber} emitido automáticamente para el pedido ${ev.orderNumber}`);
            }
            catch (err) {
                const msg = String(err?.message || err);
                if (msg.includes('already exists')) {
                    return;
                }
                this.logger.warn(`No se pudo emitir comprobante automático para pedido ${ev.orderNumber}: ${msg}`);
            }
        });
    }
};
exports.BillingOrderListener = BillingOrderListener;
exports.BillingOrderListener = BillingOrderListener = BillingOrderListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [domain_event_bus_service_1.DomainEventBus,
        billing_service_1.BillingService])
], BillingOrderListener);
//# sourceMappingURL=billing-order.listener.js.map