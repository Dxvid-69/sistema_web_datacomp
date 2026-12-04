import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { CheckoutSessionResult, CreateCheckoutSessionCommand, CreatePaymentIntentCommand, PaymentGatewayPort, PaymentIntentResult, RetrievedCheckoutSession } from '../../application/ports/payment-gateway.port';
export interface PaymentChargeClient {
    createChargeIntent(request: CreatePaymentIntentCommand): Promise<PaymentIntentResult>;
    createCheckoutSession(request: CreateCheckoutSessionCommand): Promise<CheckoutSessionResult>;
    retrieveCheckoutSession(sessionId: string): Promise<RetrievedCheckoutSession>;
}
export interface PaymentWebhookVerifier<TEvent = unknown> {
    verifyAndParse(payload: Buffer | string | Record<string, unknown>, signature: string): TEvent;
}
export interface PaymentRefundClient {
    cancelPendingIntent(intentId: string): Promise<void>;
    createRefund(intentId: string, amountInMinorUnits: number, reason?: string): Promise<string>;
}
export interface PaymentProviderFactory<TEvent = unknown> {
    readonly providerCode: string;
    createChargeClient(): PaymentChargeClient;
    createWebhookVerifier(): PaymentWebhookVerifier<TEvent>;
    createRefundClient(): PaymentRefundClient;
}
export declare class StripePaymentProviderFactory implements PaymentProviderFactory<Stripe.Event> {
    private readonly gateway;
    private readonly configService;
    readonly providerCode = "stripe";
    private readonly stripe;
    private readonly webhookSecret;
    constructor(gateway: PaymentGatewayPort, configService: ConfigService);
    createChargeClient(): PaymentChargeClient;
    createWebhookVerifier(): PaymentWebhookVerifier<Stripe.Event>;
    createRefundClient(): PaymentRefundClient;
}
export declare class PaymentProviderRegistry {
    private readonly factories;
    constructor(stripeFactory: StripePaymentProviderFactory);
    register(factory: PaymentProviderFactory<any>): void;
    getFactory<TEvent = unknown>(providerCode: string): PaymentProviderFactory<TEvent>;
}
