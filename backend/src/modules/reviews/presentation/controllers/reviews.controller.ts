import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from '../../application/services/reviews.service';
import {
  CreateReviewRequestDto,
  ListReviewsQueryDto,
  ReviewResponseDto,
} from '../dto/reviews.dto';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';

@ApiTags('Product Reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get('product/:productId')
  @ApiOperation({ summary: 'List published customer reviews for a product with average rating' })
  async listProductReviews(
    @Param('productId', ParseBigIntPipe) productId: bigint,
    @Query() query: ListReviewsQueryDto,
  ) {
    return this.reviewsService.listProductReviews(productId, query);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Submit a product review (supports verified purchase link)' })
  async createReview(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateReviewRequestDto,
  ): Promise<ReviewResponseDto> {
    if (user.actorType !== 'CUSTOMER') {
      throw new ForbiddenException('Solo los clientes pueden publicar reseñas desde la tienda online.');
    }
    return this.reviewsService.createReview(BigInt(user.sub), dto);
  }
}
