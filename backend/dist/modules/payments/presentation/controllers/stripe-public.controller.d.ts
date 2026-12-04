import { PaymentsService } from '../../application/services/payments.service';
export declare class StripePublicController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    getStripeStatus(): Promise<import("../../application/ports/payment-gateway.port").StripeStatusResult>;
    confirmStripeSession(body: {
        sessionId: string;
        orderId?: string;
    }): Promise<{
        confirmed: boolean;
        orderId: string;
        orderNumber: string | undefined;
        status: string;
        sessionId: string;
    }>;
}
