import { PaymentsService } from '../../application/services/payments.service';
import { PaymentResponseDto, RefundRequestDto } from '../dto/payments.dto';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    listPayments(): Promise<{
        id: string;
        orderId: string;
        orderNumber: string;
        customerName: string;
        amount: string;
        currency: string;
        status: string;
        stripePaymentIntentId: string | null;
        stripeStatus: string | null;
        stripeChargeId: string | null;
        stripeLivemode: boolean;
        cardBrand: string | null;
        cardLast4: string | null;
        errorCode: string | null;
        errorMessage: string | null;
        paidAt: string | null;
        refundedAt: string | null;
        createdAt: string;
        refundsCount: number;
    }[]>;
    listPaymentEvents(): Promise<{
        id: string;
        paymentId: string | null;
        providerEventId: string;
        eventType: string;
        content: import("@prisma/client/runtime/library").JsonValue;
        processed: boolean;
        receivedAt: string;
        processedAt: string | null;
        errorMessage: string | null;
    }[]>;
    getPayment(id: bigint): Promise<PaymentResponseDto>;
    refundPayment(id: bigint, dto: RefundRequestDto): Promise<{
        message: string;
    }>;
}
