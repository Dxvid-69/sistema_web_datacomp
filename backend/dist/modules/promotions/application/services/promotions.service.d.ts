import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CouponResponseDto, CreateCouponRequestDto, CreatePromotionRequestDto, PromotionResponseDto, ValidateCouponRequestDto } from '../../presentation/dto/promotions.dto';
export declare class PromotionsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createPromotion(dto: CreatePromotionRequestDto): Promise<PromotionResponseDto>;
    listActivePromotions(): Promise<PromotionResponseDto[]>;
    createCoupon(dto: CreateCouponRequestDto): Promise<CouponResponseDto>;
    validateCoupon(dto: ValidateCouponRequestDto): Promise<{
        id: string;
        code: string;
        discountPercentage: number;
        discountAmount: string;
        minimumPurchase: string;
        isValid: boolean;
    }>;
    listCoupons(): Promise<CouponResponseDto[]>;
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
    updatePromotion(id: bigint, dto: {
        name?: string;
        description?: string;
        discountPercentage?: number;
        startsAt?: string;
        endsAt?: string;
        active?: boolean;
    }): Promise<{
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
    updateCoupon(id: bigint, dto: {
        code?: string;
        discountPercentage?: number;
        minimumPurchase?: number;
        maxUses?: number | null;
        startDate?: string | null;
        endDate?: string | null;
        active?: boolean;
    }): Promise<CouponResponseDto>;
    deactivateCoupon(id: bigint): Promise<{
        message: string;
    }>;
    private toPromoResponse;
    private toCouponResponse;
}
