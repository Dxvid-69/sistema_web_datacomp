import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  BusinessRuleViolationException,
  EntityNotFoundException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import {
  CreateReviewRequestDto,
  ListReviewsQueryDto,
  ModerateReviewRequestDto,
  ReviewResponseDto,
} from '../../presentation/dto/reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async createReview(customerId: bigint, dto: CreateReviewRequestDto): Promise<ReviewResponseDto> {
    const productId = BigInt(dto.productId);

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== 'ACTIVO') {
      throw new EntityNotFoundException('Product', dto.productId);
    }

    let orderDetailId: bigint | null = null;
    if (dto.orderDetailId) {
      orderDetailId = BigInt(dto.orderDetailId);

      const detail = await this.prisma.orderDetail.findUnique({
        where: { id: orderDetailId },
        include: { order: true, review: true },
      });

      if (!detail) {
        throw new EntityNotFoundException('OrderDetail', dto.orderDetailId);
      }

      if (detail.order.customerId !== customerId) {
        throw new BusinessRuleViolationException('You can only review items from your own purchases');
      }

      if (detail.order.status !== 'COMPLETADO') {
        throw new BusinessRuleViolationException(
          'Verified review requires a completed purchase order',
        );
      }

      if (detail.productId !== productId) {
        throw new BusinessRuleViolationException('Order detail does not correspond to this product');
      }

      if (detail.review) {
        throw new BusinessRuleViolationException('A review has already been submitted for this purchase item');
      }
    } else {
      // Detectar automáticamente si el cliente tiene una compra confirmada/completada de este producto sin reseña previa
      const matchingDetail = await this.prisma.orderDetail.findFirst({
        where: {
          productId,
          order: {
            customerId,
            status: { in: ['CONFIRMADO', 'COMPLETADO'] },
          },
          review: null,
        },
        orderBy: { id: 'desc' },
      });
      if (matchingDetail) {
        orderDetailId = matchingDetail.id;
      }
    }

    const created = await this.prisma.productReview.create({
      data: {
        productId,
        customerId,
        orderDetailId,
        rating: dto.rating,
        title: dto.title?.trim() || null,
        comment: dto.comment.trim(),
        status: 'PUBLICADA',
      },
      include: {
        customer: true,
      },
    });

    return this.mapToResponse(created);
  }

  async moderateReview(reviewId: bigint, dto: ModerateReviewRequestDto): Promise<ReviewResponseDto> {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new EntityNotFoundException('ProductReview', reviewId.toString());
    }

    const updated = await this.prisma.productReview.update({
      where: { id: reviewId },
      data: { status: dto.status },
      include: { customer: true },
    });

    return this.mapToResponse(updated);
  }

  async listProductReviews(
    productId: bigint,
    query: ListReviewsQueryDto,
  ) {
    const where = {
      productId,
      status: 'PUBLICADA',
    };

    const [total, items, agg, breakdownRows] = await Promise.all([
      this.prisma.productReview.count({ where }),
      this.prisma.productReview.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: { customer: true },
      }),
      this.prisma.productReview.aggregate({
        where,
        _avg: { rating: true },
        _count: { _all: true },
      }),
      this.prisma.productReview.groupBy({
        by: ['rating'],
        where,
        _count: { _all: true },
      }),
    ]);

    const ratingBreakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const row of breakdownRows) {
      if (row.rating >= 1 && row.rating <= 5) {
        ratingBreakdown[row.rating] = row._count._all;
      }
    }

    const averageRating = agg._avg.rating ? Number(Number(agg._avg.rating).toFixed(1)) : 0;
    const mapped = items.map((r) => this.mapToResponse(r));
    const pageResp = new PaginatedResponseDto(mapped, total, query.page, query.limit);

    return {
      ...pageResp,
      averageRating,
      totalReviews: agg._count._all,
      ratingBreakdown,
    };
  }

  async listAllReviews(
    query: ListReviewsQueryDto,
  ): Promise<PaginatedResponseDto<ReviewResponseDto>> {
    const where: any = {};
    if (query.status) {
      where.status = query.status;
    }

    const [total, items] = await Promise.all([
      this.prisma.productReview.count({ where }),
      this.prisma.productReview.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: { customer: true },
      }),
    ]);

    const mapped = items.map((r) => this.mapToResponse(r));
    return new PaginatedResponseDto(mapped, total, query.page, query.limit);
  }

  private mapToResponse(review: any): ReviewResponseDto {
    const customerName = review.customer?.name
      ? String(review.customer.name).trim()
      : 'Cliente';

    return {
      id: review.id.toString(),
      productId: review.productId.toString(),
      customerName,
      isVerifiedPurchase: review.orderDetailId !== null,
      rating: review.rating,
      title: review.title ?? undefined,
      comment: review.comment,
      status: review.status,
      createdAt: review.createdAt,
    };
  }
}
