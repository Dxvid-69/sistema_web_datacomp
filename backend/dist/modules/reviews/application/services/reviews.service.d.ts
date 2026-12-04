import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { CreateReviewRequestDto, ListReviewsQueryDto, ModerateReviewRequestDto, ReviewResponseDto } from '../../presentation/dto/reviews.dto';
export declare class ReviewsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createReview(customerId: bigint, dto: CreateReviewRequestDto): Promise<ReviewResponseDto>;
    moderateReview(reviewId: bigint, dto: ModerateReviewRequestDto): Promise<ReviewResponseDto>;
    listProductReviews(productId: bigint, query: ListReviewsQueryDto): Promise<{
        averageRating: number;
        totalReviews: number;
        ratingBreakdown: Record<number, number>;
        data: ReviewResponseDto[];
        meta: import("../../../../shared/presentation/dto/paginated.response.dto").PaginationMetaDto;
    }>;
    listAllReviews(query: ListReviewsQueryDto): Promise<PaginatedResponseDto<ReviewResponseDto>>;
    private mapToResponse;
}
