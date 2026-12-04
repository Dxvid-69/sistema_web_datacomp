import { PromotionsService } from '../../application/services/promotions.service';
import { CouponResponseDto, CreateCouponRequestDto, CreatePromotionRequestDto, PromotionResponseDto, ValidateCouponRequestDto } from '../dto/promotions.dto';
export declare class PromotionsController {
    private readonly promotionsService;
    constructor(promotionsService: PromotionsService);
    listActivePromotions(): Promise<PromotionResponseDto[]>;
    validateCoupon(dto: ValidateCouponRequestDto): Promise<{
        id: string;
        code: string;
        discountPercentage: number;
        discountAmount: string;
        minimumPurchase: string;
        isValid: boolean;
    }>;
    listAllPromotions(): Promise<{
        productSku: string;
        productName: string;
        createdAt: string;
        id: string;
        productId: string;
        name: string;
        description: string | null;
        discountPercentage: string;
        startsAt: string;
        endsAt: string;
        active: boolean;
    }[]>;
    createPromotion(dto: CreatePromotionRequestDto): Promise<PromotionResponseDto>;
    updatePromotion(id: bigint, dto: any): Promise<{
        productSku: string;
        productName: string;
        id: string;
        productId: string;
        name: string;
        description: string | null;
        discountPercentage: string;
        startsAt: string;
        endsAt: string;
        active: boolean;
    }>;
    createCoupon(dto: CreateCouponRequestDto): Promise<CouponResponseDto>;
    listCoupons(): Promise<CouponResponseDto[]>;
    updateCoupon(id: bigint, dto: any): Promise<CouponResponseDto>;
    deactivateCoupon(id: bigint): Promise<{
        message: string;
    }>;
}
