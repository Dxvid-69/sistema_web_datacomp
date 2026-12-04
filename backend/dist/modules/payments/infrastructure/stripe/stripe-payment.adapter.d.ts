import { ConfigService } from '@nestjs/config';
import { CheckoutSessionResult, CreateCheckoutSessionCommand, CreatePaymentIntentCommand, PaymentGatewayPort, PaymentIntentResult, RetrievedCheckoutSession, StripeStatusResult } from '../../application/ports/payment-gateway.port';
export declare class StripePaymentAdapter implements PaymentGatewayPort {
    private readonly configService;
    private readonly stripe;
    private readonly apiKey;
    private readonly logger;
    constructor(configService: ConfigService);
    checkConnectivity(): Promise<StripeStatusResult>;
    createIntent(command: CreatePaymentIntentCommand): Promise<PaymentIntentResult>;
    createCheckoutSession(command: CreateCheckoutSessionCommand): Promise<CheckoutSessionResult>;
    retrieveCheckoutSession(sessionId: string): Promise<RetrievedCheckoutSession>;
    cancelIntent(paymentIntentId: string): Promise<void>;
    createRefund(paymentIntentId: string, amountInMinorUnits: number, reason?: string): Promise<string>;
}
