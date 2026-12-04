import { CartsService } from '../../application/services/carts.service';
import { AddCartItemRequestDto, UpdateCartItemRequestDto, MergeCartRequestDto, CartSummaryResponseDto } from '../dto/carts.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class CartsController {
    private readonly cartsService;
    constructor(cartsService: CartsService);
    private assertCustomer;
    getOrCreateCart(user: CurrentUserPayload): Promise<CartSummaryResponseDto>;
    getCart(user: CurrentUserPayload, id: bigint, couponCode?: string): Promise<CartSummaryResponseDto>;
    addItem(user: CurrentUserPayload, id: bigint, dto: AddCartItemRequestDto): Promise<CartSummaryResponseDto>;
    updateItem(user: CurrentUserPayload, id: bigint, itemId: bigint, dto: UpdateCartItemRequestDto): Promise<CartSummaryResponseDto>;
    removeItem(user: CurrentUserPayload, id: bigint, itemId: bigint): Promise<CartSummaryResponseDto>;
    mergeCart(user: CurrentUserPayload, dto: MergeCartRequestDto): Promise<CartSummaryResponseDto>;
}
