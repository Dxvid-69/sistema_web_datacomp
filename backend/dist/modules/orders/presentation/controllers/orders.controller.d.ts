import { OrdersService } from '../../application/services/orders.service';
import { CancelOrderRequestDto, ListOrdersQueryDto, OrderResponseDto, OrderSummaryResponseDto } from '../dto/orders.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    listMyOrders(user: CurrentUserPayload, query: ListOrdersQueryDto): Promise<PaginatedResponseDto<OrderSummaryResponseDto>>;
    getOrder(user: CurrentUserPayload, id: bigint): Promise<OrderResponseDto>;
    cancelOrder(user: CurrentUserPayload, id: bigint, dto: CancelOrderRequestDto): Promise<OrderResponseDto>;
}
