import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class CreateReviewRequestDto {
    productId: string;
    orderDetailId?: string;
    rating: number;
    title?: string;
    comment: string;
}
export declare class ModerateReviewRequestDto {
    status: 'PUBLICADA' | 'RECHAZADA';
}
export declare class ReviewResponseDto {
    id: string;
    productId: string;
    customerName: string;
    isVerifiedPurchase: boolean;
    rating: number;
    title?: string;
    comment: string;
    status: string;
    createdAt: Date;
}
export declare class ListReviewsQueryDto extends PaginationQueryDto {
    status?: string;
}
