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
var StripeWebhookProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeWebhookProcessor = exports.AbstractWebhookProcessor = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const payment_provider_factory_1 = require("../../domain/factories/payment-provider.factory");
const payments_service_1 = require("../services/payments.service");
class AbstractWebhookProcessor {
    prisma;
    logger;
    constructor(prisma, loggerContext) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(loggerContext);
    }
    async process(payload, signature) {
        if (!signature) {
            throw new common_1.BadRequestException('Missing webhook signature header');
        }
        let event;
        try {
            event = this.verifySignature(payload, signature);
        }
        catch (err) {
            this.logger.error(`Webhook signature verification failed: ${err.message}`);
            throw new common_1.BadRequestException(`Webhook Error: ${err.message}`);
        }
        const eventId = this.parseEventId(event);
        const eventType = this.parseEventType(event);
        const existingEvent = await this.prisma.paymentEvent.findUnique({
            where: { providerEventId: eventId },
        });
        if (existingEvent && existingEvent.processed) {
            this.logger.log(`Event ${eventId} already processed. Acknowledging with 200 OK.`);
            return { received: true };
        }
        if (!existingEvent) {
            await this.prisma.paymentEvent.create({
                data: {
                    providerEventId: eventId,
                    eventType,
                    content: event,
                    processed: false,
                },
            });
        }
        try {
            await this.dispatchBusinessEvent(event);
            await this.prisma.paymentEvent.update({
                where: { providerEventId: eventId },
                data: {
                    processed: true,
                    processedAt: new Date(),
                },
            });
        }
        catch (err) {
            this.logger.error(`Error processing webhook event ${eventId}: ${err.message}`, err.stack);
            await this.prisma.paymentEvent.update({
                where: { providerEventId: eventId },
                data: {
                    errorMessage: err.message,
                },
            });
            throw err;
        }
        return { received: true };
    }
}
exports.AbstractWebhookProcessor = AbstractWebhookProcessor;
let StripeWebhookProcessor = StripeWebhookProcessor_1 = class StripeWebhookProcessor extends AbstractWebhookProcessor {
    providerRegistry;
    paymentsService;
    constructor(prisma, providerRegistry, paymentsService) {
        super(prisma, StripeWebhookProcessor_1.name);
        this.providerRegistry = providerRegistry;
        this.paymentsService = paymentsService;
    }
    verifySignature(payload, signature) {
        const verifier = this.providerRegistry.getFactory('stripe').createWebhookVerifier();
        return verifier.verifyAndParse(payload, signature);
    }
    parseEventId(event) {
        return event.id;
    }
    parseEventType(event) {
        return event.type;
    }
    async dispatchBusinessEvent(event) {
        switch (event.type) {
            case 'payment_intent.succeeded': {
                const pi = event.data.object;
                const charge = pi.latest_charge;
                const paymentMethod = charge?.payment_method_details?.card;
                await this.paymentsService.reconcilePayment(pi.id, pi.amount_received, typeof charge === 'string' ? charge : charge?.id, paymentMethod?.brand ?? undefined, paymentMethod?.last4 ?? undefined);
                break;
            }
            case 'payment_intent.payment_failed': {
                const pi = event.data.object;
                await this.paymentsService.handlePaymentFailed(pi.id, pi.last_payment_error?.code, pi.last_payment_error?.message);
                break;
            }
            case 'payment_intent.canceled': {
                const pi = event.data.object;
                await this.paymentsService.handlePaymentCanceled(pi.id);
                break;
            }
            default:
                this.logger.log(`Unhandled stripe event type: ${event.type}`);
        }
    }
};
exports.StripeWebhookProcessor = StripeWebhookProcessor;
exports.StripeWebhookProcessor = StripeWebhookProcessor = StripeWebhookProcessor_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        payment_provider_factory_1.PaymentProviderRegistry,
        payments_service_1.PaymentsService])
], StripeWebhookProcessor);
//# sourceMappingURL=abstract-webhook.processor.js.map