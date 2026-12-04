export interface CreatePaymentIntentCommand {
    orderId: string;
    orderNumber: string;
    amountInMinorUnits: number;
    currency: string;
    idempotencyKey: string;
}
export interface PaymentIntentResult {
    paymentIntentId: string;
    clientSecret: string;
    status: string;
    livemode: boolean;
}
export interface CreateCheckoutSessionCommand {
    orderId: string;
    orderNumber: string;
    amountInMinorUnits: number;
    currency: string;
    customerEmail?: string;
    successUrl: string;
    cancelUrl: string;
    items: {
        name: string;
        quantity: number;
        unitAmountInMinorUnits: number;
        imageUrl?: string;
    }[];
}
export interface CheckoutSessionResult {
    sessionId: string;
    checkoutUrl: string;
    paymentIntentId?: string;
    livemode: boolean;
}
export interface RetrievedCheckoutSession {
    sessionId: string;
    paymentStatus: string;
    status: string;
    paymentIntentId?: string;
    amountTotal: number;
    currency: string;
    orderId?: string;
}
export interface StripeStatusResult {
    connected: boolean;
    mode: 'test' | 'live' | 'unconfigured';
    currency: string;
    message: string;
}
export interface PaymentGatewayPort {
    checkConnectivity(): Promise<StripeStatusResult>;
    createIntent(command: CreatePaymentIntentCommand): Promise<PaymentIntentResult>;
    createCheckoutSession(command: CreateCheckoutSessionCommand): Promise<CheckoutSessionResult>;
    retrieveCheckoutSession(sessionId: string): Promise<RetrievedCheckoutSession>;
    cancelIntent(paymentIntentId: string): Promise<void>;
    createRefund(paymentIntentId: string, amountInMinorUnits: number, reason?: string): Promise<string>;
}
export declare const PAYMENT_GATEWAY_PORT: unique symbol;
