export declare class AddCartItemRequestDto {
    productId: string;
    quantity: number;
}
export declare class UpdateCartItemRequestDto {
    quantity: number;
}
export declare class MergeCartRequestDto {
    guestToken: string;
}
export declare class CartItemResponseDto {
    id: string;
    productId: string;
    productName: string;
    sku: string;
    imagen_url?: string | null;
    mainImageUrl?: string;
    quantity: number;
    unitPrice: string;
    discountPercentage: number;
    discountAmount: string;
    totalPrice: string;
    availableStock: number;
}
export declare class CartSummaryResponseDto {
    id: string;
    guestToken?: string;
    status: string;
    items: CartItemResponseDto[];
    totalItems: number;
    subtotal: string;
    productDiscount: string;
    couponDiscount: string;
    totalDiscount: string;
    total: string;
    includedTax: string;
}
