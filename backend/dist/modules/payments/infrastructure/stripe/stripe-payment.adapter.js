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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var StripePaymentAdapter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripePaymentAdapter = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const stripe_1 = __importDefault(require("stripe"));
let StripePaymentAdapter = StripePaymentAdapter_1 = class StripePaymentAdapter {
    configService;
    stripe;
    apiKey;
    logger = new common_1.Logger(StripePaymentAdapter_1.name);
    constructor(configService) {
        this.configService = configService;
        this.apiKey = this.configService.get('stripe.secretKey') || '';
        this.stripe = new stripe_1.default(this.apiKey || 'sk_test_placeholder', {
            apiVersion: '2025-02-24.acacia',
        });
    }
    async checkConnectivity() {
        if (!this.apiKey || this.apiKey.includes('placeholder') || !this.apiKey.startsWith('sk_')) {
            return {
                connected: false,
                mode: 'unconfigured',
                currency: 'PEN',
                message: 'La pasarela de pago Stripe no está configurada correctamente en el servidor.',
            };
        }
        try {
            const balance = await this.stripe.balance.retrieve();
            return {
                connected: true,
                mode: balance.livemode ? 'live' : 'test',
                currency: 'PEN',
                message: 'Pasarela de pago Stripe conectada y operativa.',
            };
        }
        catch (err) {
            this.logger.error(`Stripe connectivity check failed: ${err.message}`);
            return {
                connected: false,
                mode: 'unconfigured',
                currency: 'PEN',
                message: `Error de conexión con la pasarela de pago Stripe: ${err.message}`,
            };
        }
    }
    async createIntent(command) {
        try {
            const intent = await this.stripe.paymentIntents.create({
                amount: command.amountInMinorUnits,
                currency: command.currency.toLowerCase(),
                payment_method_types: ['card'],
                metadata: {
                    orderId: command.orderId,
                    orderNumber: command.orderNumber,
                },
            }, {
                idempotencyKey: command.idempotencyKey,
            });
            return {
                paymentIntentId: intent.id,
                clientSecret: intent.client_secret || '',
                status: intent.status,
                livemode: intent.livemode,
            };
        }
        catch (err) {
            this.logger.error(`Stripe createIntent failed for order ${command.orderId}: ${err.message}`, err.stack);
            throw err;
        }
    }
    async createCheckoutSession(command) {
        try {
            const session = await this.stripe.checkout.sessions.create({
                mode: 'payment',
                customer_email: command.customerEmail,
                client_reference_id: command.orderNumber,
                line_items: [
                    {
                        price_data: {
                            currency: command.currency.toLowerCase(),
                            product_data: {
                                name: `Pedido DataComp ${command.orderNumber}`,
                                description: command.items
                                    .map((i) => `${i.quantity}x ${i.name.slice(0, 60)}`)
                                    .join(', ')
                                    .slice(0, 250),
                            },
                            unit_amount: command.amountInMinorUnits,
                        },
                        quantity: 1,
                    },
                ],
                metadata: {
                    orderId: command.orderId,
                    orderNumber: command.orderNumber,
                },
                success_url: command.successUrl,
                cancel_url: command.cancelUrl,
            });
            if (!session.url) {
                throw new Error('Stripe no devolvió una URL de pago válida.');
            }
            return {
                sessionId: session.id,
                checkoutUrl: session.url,
                paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : undefined,
                livemode: session.livemode,
            };
        }
        catch (err) {
            this.logger.error(`Stripe createCheckoutSession failed for order ${command.orderId}: ${err.message}`, err.stack);
            throw err;
        }
    }
    async retrieveCheckoutSession(sessionId) {
        const session = await this.stripe.checkout.sessions.retrieve(sessionId);
        return {
            sessionId: session.id,
            paymentStatus: session.payment_status,
            status: session.status || 'unknown',
            paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : undefined,
            amountTotal: session.amount_total ?? 0,
            currency: (session.currency || 'pen').toUpperCase(),
            orderId: session.metadata?.orderId,
        };
    }
    async cancelIntent(paymentIntentId) {
        try {
            await this.stripe.paymentIntents.cancel(paymentIntentId);
        }
        catch (err) {
            this.logger.warn(`Stripe cancelIntent failed for ${paymentIntentId}: ${err.message}`);
        }
    }
    async createRefund(paymentIntentId, amountInMinorUnits, reason) {
        const refund = await this.stripe.refunds.create({
            payment_intent: paymentIntentId,
            amount: amountInMinorUnits,
            reason: 'requested_by_customer',
        });
        return refund.id;
    }
};
exports.StripePaymentAdapter = StripePaymentAdapter;
exports.StripePaymentAdapter = StripePaymentAdapter = StripePaymentAdapter_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StripePaymentAdapter);
//# sourceMappingURL=stripe-payment.adapter.js.map