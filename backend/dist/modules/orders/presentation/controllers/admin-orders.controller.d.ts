import { OrdersService } from '../../application/services/orders.service';
import { CancelOrderRequestDto, ListOrdersQueryDto, OrderResponseDto, OrderSummaryResponseDto } from '../dto/orders.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class AdminOrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    listAllOrders(query: ListOrdersQueryDto): Promise<PaginatedResponseDto<OrderSummaryResponseDto>>;
    getOrder(id: bigint): Promise<OrderResponseDto>;
    updateStatus(user: CurrentUserPayload, id: bigint, dto: {
        status: string;
    }): Promise<OrderResponseDto>;
    cancelOrder(user: CurrentUserPayload, id: bigint, dto: CancelOrderRequestDto): Promise<OrderResponseDto>;
}
