export declare class CreatePromotionRequestDto {
    productId: string;
    name: string;
    description?: string;
    discountPercentage: number;
    startsAt: string;
    endsAt: string;
}
export declare class PromotionResponseDto {
    id: string;
    productId: string;
    name: string;
    description: string | null;
    discountPercentage: string;
    startsAt: string;
    endsAt: string;
    active: boolean;
}
export declare class CreateCouponRequestDto {
    code: string;
    discountPercentage: number;
    minimumPurchase?: number;
    maxUses?: number;
    startDate?: string;
    endDate?: string;
}
export declare class ValidateCouponRequestDto {
    code: string;
    subtotal: number;
}
export declare class CouponResponseDto {
    id: string;
    code: string;
    discountPercentage: string;
    minimumPurchase: string;
    maxUses: number | null;
    currentUses: number;
    active: boolean;
    startDate: string | null;
    endDate: string | null;
}
