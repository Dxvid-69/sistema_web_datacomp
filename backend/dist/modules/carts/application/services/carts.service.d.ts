import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CartSummaryResponseDto } from '../../presentation/dto/carts.dto';
export declare class CartsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getOrCreateCart(customerId?: bigint, guestToken?: string): Promise<{
        id: bigint;
        guestToken?: string;
    }>;
    addItem(cartId: bigint, productId: bigint, quantity: number): Promise<CartSummaryResponseDto>;
    updateItem(cartId: bigint, cartItemId: bigint, quantity: number): Promise<CartSummaryResponseDto>;
    removeItem(cartId: bigint, cartItemId: bigint): Promise<CartSummaryResponseDto>;
    mergeGuestCart(customerId: bigint, guestToken: string): Promise<CartSummaryResponseDto>;
    getCartSummary(cartId: bigint, couponCode?: string): Promise<CartSummaryResponseDto>;
    private ensureActiveCart;
}
