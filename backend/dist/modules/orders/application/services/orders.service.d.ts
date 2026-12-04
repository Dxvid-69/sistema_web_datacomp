import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { StockReservationPort } from '../../../inventory/application/ports/outbound/stock-reservation.port';
import { ListOrdersQueryDto, OrderResponseDto, OrderSummaryResponseDto } from '../../presentation/dto/orders.dto';
export declare class OrdersService {
    private readonly prisma;
    private readonly stockReservationPort;
    constructor(prisma: PrismaService, stockReservationPort: StockReservationPort);
    getOrderById(orderId: bigint, customerId?: bigint): Promise<OrderResponseDto>;
    listMyOrders(customerId: bigint, query: ListOrdersQueryDto): Promise<PaginatedResponseDto<OrderSummaryResponseDto>>;
    listAllOrders(query: ListOrdersQueryDto): Promise<PaginatedResponseDto<any>>;
    updateOrderStatus(orderId: bigint, newStatus: string, userId?: bigint): Promise<OrderResponseDto>;
    cancelOrder(orderId: bigint, reason: string, userId?: bigint): Promise<OrderResponseDto>;
    private mapToResponse;
}
