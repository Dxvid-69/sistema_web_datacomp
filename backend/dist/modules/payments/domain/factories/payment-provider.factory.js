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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentProviderRegistry = exports.StripePaymentProviderFactory = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
const payment_gateway_port_1 = require("../../application/ports/payment-gateway.port");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
let StripePaymentProviderFactory = class StripePaymentProviderFactory {
    gateway;
    configService;
    providerCode = 'stripe';
    stripe;
    webhookSecret;
    constructor(gateway, configService) {
        this.gateway = gateway;
        this.configService = configService;
        const apiKey = this.configService.get('stripe.secretKey') || 'sk_test_placeholder';
        this.webhookSecret = this.configService.get('stripe.webhookSecret') || '';
        this.stripe = new stripe_1.default(apiKey, {
            apiVersion: '2025-02-24.acacia',
        });
    }
    createChargeClient() {
        return {
            createChargeIntent: (req) => this.gateway.createIntent(req),
            createCheckoutSession: (req) => this.gateway.createCheckoutSession(req),
            retrieveCheckoutSession: (sessionId) => this.gateway.retrieveCheckoutSession(sessionId),
        };
    }
    createWebhookVerifier() {
        return {
            verifyAndParse: (payload, signature) => {
                if (this.webhookSecret &&
                    this.webhookSecret !==
                        'whsec_0000000000000000000000000000000000000000000000000000000000000000') {
                    return this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
                }
                if (Buffer.isBuffer(payload)) {
                    return JSON.parse(payload.toString('utf8'));
                }
                if (typeof payload === 'string') {
                    return JSON.parse(payload);
                }
                return payload;
            },
        };
    }
    createRefundClient() {
        return {
            cancelPendingIntent: (intentId) => this.gateway.cancelIntent(intentId),
            createRefund: (intentId, amount, reason) => this.gateway.createRefund(intentId, amount, reason),
        };
    }
};
exports.StripePaymentProviderFactory = StripePaymentProviderFactory;
exports.StripePaymentProviderFactory = StripePaymentProviderFactory = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(payment_gateway_port_1.PAYMENT_GATEWAY_PORT)),
    __metadata("design:paramtypes", [Object, config_1.ConfigService])
], StripePaymentProviderFactory);
let PaymentProviderRegistry = class PaymentProviderRegistry {
    factories = new Map();
    constructor(stripeFactory) {
        this.register(stripeFactory);
    }
    register(factory) {
        this.factories.set(factory.providerCode.toLowerCase(), factory);
    }
    getFactory(providerCode) {
        const factory = this.factories.get(providerCode.toLowerCase());
        if (!factory) {
            throw new domain_exception_1.BusinessRuleViolationException(`Pasarela de pago no soportada: "${providerCode}".`);
        }
        return factory;
    }
};
exports.PaymentProviderRegistry = PaymentProviderRegistry;
exports.PaymentProviderRegistry = PaymentProviderRegistry = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [StripePaymentProviderFactory])
], PaymentProviderRegistry);
//# sourceMappingURL=payment-provider.factory.js.map