import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StockReservationPort } from '../../../inventory/application/ports/outbound/stock-reservation.port';
import { PaymentGatewayPort } from '../ports/payment-gateway.port';
import { PaymentResponseDto } from '../../presentation/dto/payments.dto';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
export declare class PaymentsService {
    private readonly prisma;
    private readonly stockReservationPort;
    private readonly paymentGateway;
    private readonly eventBus;
    private readonly logger;
    constructor(prisma: PrismaService, stockReservationPort: StockReservationPort, paymentGateway: PaymentGatewayPort, eventBus: DomainEventBus);
    reconcilePayment(paymentIntentId: string, stripeAmount: number, chargeId?: string, cardBrand?: string, cardLast4?: string): Promise<void>;
    handlePaymentFailed(paymentIntentId: string, errorCode?: string, errorMessage?: string): Promise<void>;
    handlePaymentCanceled(paymentIntentId: string): Promise<void>;
    requestRefund(paymentId: bigint, amount: number, reason?: string): Promise<void>;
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
    checkStripeStatus(): Promise<import("../ports/payment-gateway.port").StripeStatusResult>;
    confirmCheckoutSession(sessionId: string, fallbackOrderId?: string): Promise<{
        confirmed: boolean;
        orderId: string;
        orderNumber: string | undefined;
        status: string;
        sessionId: string;
    }>;
    getPayment(paymentId: bigint): Promise<PaymentResponseDto>;
}
