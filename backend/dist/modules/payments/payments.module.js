"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsModule = void 0;
const common_1 = require("@nestjs/common");
const payment_gateway_port_1 = require("./application/ports/payment-gateway.port");
const stripe_payment_adapter_1 = require("./infrastructure/stripe/stripe-payment.adapter");
const payments_service_1 = require("./application/services/payments.service");
const reservation_expiration_job_1 = require("./application/jobs/reservation-expiration.job");
const stripe_webhook_controller_1 = require("./presentation/controllers/stripe-webhook.controller");
const stripe_public_controller_1 = require("./presentation/controllers/stripe-public.controller");
const payments_controller_1 = require("./presentation/controllers/payments.controller");
const inventory_module_1 = require("../inventory/inventory.module");
const payment_provider_factory_1 = require("./domain/factories/payment-provider.factory");
const abstract_webhook_processor_1 = require("./application/webhooks/abstract-webhook.processor");
let PaymentsModule = class PaymentsModule {
};
exports.PaymentsModule = PaymentsModule;
exports.PaymentsModule = PaymentsModule = __decorate([
    (0, common_1.Module)({
        imports: [inventory_module_1.InventoryModule],
        controllers: [stripe_webhook_controller_1.StripeWebhookController, stripe_public_controller_1.StripePublicController, payments_controller_1.PaymentsController],
        providers: [
            payments_service_1.PaymentsService,
            reservation_expiration_job_1.ReservationExpirationJob,
            payment_provider_factory_1.StripePaymentProviderFactory,
            payment_provider_factory_1.PaymentProviderRegistry,
            abstract_webhook_processor_1.StripeWebhookProcessor,
            {
                provide: payment_gateway_port_1.PAYMENT_GATEWAY_PORT,
                useClass: stripe_payment_adapter_1.StripePaymentAdapter,
            },
        ],
        exports: [payment_gateway_port_1.PAYMENT_GATEWAY_PORT, payments_service_1.PaymentsService, payment_provider_factory_1.PaymentProviderRegistry],
    })
], PaymentsModule);
//# sourceMappingURL=payments.module.js.map