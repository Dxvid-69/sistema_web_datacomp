import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from '../../application/services/reviews.service';
import {
  ListReviewsQueryDto,
  ModerateReviewRequestDto,
  ReviewResponseDto,
} from '../dto/reviews.dto';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@ApiTags('Reviews Moderation (Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN)
@Controller('admin/reviews')
export class AdminReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'List all reviews for moderation' })
  async listAllReviews(
    @Query() query: ListReviewsQueryDto,
  ): Promise<PaginatedResponseDto<ReviewResponseDto>> {
    return this.reviewsService.listAllReviews(query);
  }

  @Patch(':id/moderate')
  @ApiOperation({ summary: 'Approve (PUBLICADA) or reject (RECHAZADA) a product review' })
  async moderateReview(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: ModerateReviewRequestDto,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.moderateReview(id, dto);
  }
}
