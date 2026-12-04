import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { StockReservationPort } from '../../../inventory/application/ports/outbound/stock-reservation.port';
import { PaymentGatewayPort } from '../../../payments/application/ports/payment-gateway.port';
import { DeliveryStrategyResolver } from '../../domain/strategies/delivery.strategy';
import { CheckoutValidationChain } from '../../domain/validators/checkout-validation.chain';
import { CheckoutResponseDto, CreateCheckoutRequestDto } from '../../presentation/dto/checkout.dto';
export declare class CheckoutService {
    private readonly prisma;
    private readonly stockReservationPort;
    private readonly paymentGateway;
    private readonly validationChain;
    private readonly deliveryStrategyResolver;
    private readonly eventBus;
    private readonly logger;
    constructor(prisma: PrismaService, stockReservationPort: StockReservationPort, paymentGateway: PaymentGatewayPort, validationChain: CheckoutValidationChain, deliveryStrategyResolver: DeliveryStrategyResolver, eventBus: DomainEventBus);
    createCheckout(dto: CreateCheckoutRequestDto, authenticatedCustomerId?: bigint): Promise<CheckoutResponseDto>;
}
