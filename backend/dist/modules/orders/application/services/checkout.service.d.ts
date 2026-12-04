import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { StockReservationPort } from '../../../inventory/application/ports/outbound/stock-reservation.port';
import { PaymentGatewayPort } from '../../../payments/application/ports/payment-gateway.port';
import { CheckoutResponseDto, CreateCheckoutRequestDto } from '../../presentation/dto/checkout.dto';
export declare class CheckoutService {
    private readonly prisma;
    private readonly stockReservationPort;
    private readonly paymentGateway;
    private readonly logger;
    constructor(prisma: PrismaService, stockReservationPort: StockReservationPort, paymentGateway: PaymentGatewayPort);
    createCheckout(dto: CreateCheckoutRequestDto, authenticatedCustomerId?: bigint): Promise<CheckoutResponseDto>;
}
