import { ReviewsService } from '../../application/services/reviews.service';
import { ListReviewsQueryDto, ModerateReviewRequestDto, ReviewResponseDto } from '../dto/reviews.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class AdminReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    listAllReviews(query: ListReviewsQueryDto): Promise<PaginatedResponseDto<ReviewResponseDto>>;
    moderateReview(id: bigint, dto: ModerateReviewRequestDto): Promise<ReviewResponseDto>;
}
