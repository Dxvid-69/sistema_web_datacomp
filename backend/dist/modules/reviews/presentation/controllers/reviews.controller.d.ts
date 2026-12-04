import { ReviewsService } from '../../application/services/reviews.service';
import { CreateReviewRequestDto, ListReviewsQueryDto, ReviewResponseDto } from '../dto/reviews.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    listProductReviews(productId: bigint, query: ListReviewsQueryDto): Promise<{
        averageRating: number;
        totalReviews: number;
        ratingBreakdown: Record<number, number>;
        data: ReviewResponseDto[];
        meta: import("../../../../shared/presentation/dto/paginated.response.dto").PaginationMetaDto;
    }>;
    createReview(user: CurrentUserPayload, dto: CreateReviewRequestDto): Promise<ReviewResponseDto>;
}
