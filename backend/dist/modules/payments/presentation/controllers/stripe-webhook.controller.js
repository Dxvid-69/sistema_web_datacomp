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
var StripeWebhookController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeWebhookController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const stripe_1 = __importDefault(require("stripe"));
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const public_decorator_1 = require("../../../../shared/presentation/decorators/public.decorator");
const payments_service_1 = require("../../application/services/payments.service");
let StripeWebhookController = StripeWebhookController_1 = class StripeWebhookController {
    configService;
    prisma;
    paymentsService;
    logger = new common_1.Logger(StripeWebhookController_1.name);
    stripe;
    webhookSecret;
    constructor(configService, prisma, paymentsService) {
        this.configService = configService;
        this.prisma = prisma;
        this.paymentsService = paymentsService;
        const apiKey = this.configService.get('stripe.secretKey') || 'sk_test_placeholder';
        this.webhookSecret = this.configService.get('stripe.webhookSecret') || '';
        this.stripe = new stripe_1.default(apiKey, {
            apiVersion: '2025-02-24.acacia',
        });
    }
    async handleWebhook(req, signature) {
        if (!signature) {
            throw new common_1.BadRequestException('Missing stripe-signature header');
        }
        const payload = req.rawBody || req.body;
        let event;
        try {
            if (this.webhookSecret && this.webhookSecret !== 'whsec_0000000000000000000000000000000000000000000000000000000000000000') {
                event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
            }
            else {
                event = Buffer.isBuffer(payload)
                    ? JSON.parse(payload.toString('utf8'))
                    : typeof payload === 'string'
                        ? JSON.parse(payload)
                        : payload;
            }
        }
        catch (err) {
            this.logger.error(`Webhook signature verification failed: ${err.message}`);
            throw new common_1.BadRequestException(`Webhook Error: ${err.message}`);
        }
        const existingEvent = await this.prisma.paymentEvent.findUnique({
            where: { providerEventId: event.id },
        });
        if (existingEvent && existingEvent.processed) {
            this.logger.log(`Event ${event.id} already processed. Acknowledging with 200 OK.`);
            return { received: true };
        }
        if (!existingEvent) {
            await this.prisma.paymentEvent.create({
                data: {
                    providerEventId: event.id,
                    eventType: event.type,
                    content: event,
                    processed: false,
                },
            });
        }
        try {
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
            await this.prisma.paymentEvent.update({
                where: { providerEventId: event.id },
                data: {
                    processed: true,
                    processedAt: new Date(),
                },
            });
        }
        catch (err) {
            this.logger.error(`Error processing webhook event ${event.id}: ${err.message}`, err.stack);
            await this.prisma.paymentEvent.update({
                where: { providerEventId: event.id },
                data: {
                    errorMessage: err.message,
                },
            });
            throw err;
        }
        return { received: true };
    }
};
exports.StripeWebhookController = StripeWebhookController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiExcludeEndpoint)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('stripe-signature')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StripeWebhookController.prototype, "handleWebhook", null);
exports.StripeWebhookController = StripeWebhookController = StripeWebhookController_1 = __decorate([
    (0, common_1.Controller)('webhooks/stripe'),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService,
        payments_service_1.PaymentsService])
], StripeWebhookController);
//# sourceMappingURL=stripe-webhook.controller.js.map