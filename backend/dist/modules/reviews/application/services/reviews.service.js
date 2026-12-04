"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const paginated_response_dto_1 = require("../../../../shared/presentation/dto/paginated.response.dto");
let ReviewsService = class ReviewsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createReview(customerId, dto) {
        const productId = BigInt(dto.productId);
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product || product.status !== 'ACTIVO') {
            throw new domain_exception_1.EntityNotFoundException('Product', dto.productId);
        }
        let orderDetailId = null;
        if (dto.orderDetailId) {
            orderDetailId = BigInt(dto.orderDetailId);
            const detail = await this.prisma.orderDetail.findUnique({
                where: { id: orderDetailId },
                include: { order: true, review: true },
            });
            if (!detail) {
                throw new domain_exception_1.EntityNotFoundException('OrderDetail', dto.orderDetailId);
            }
            if (detail.order.customerId !== customerId) {
                throw new domain_exception_1.BusinessRuleViolationException('You can only review items from your own purchases');
            }
            if (detail.order.status !== 'COMPLETADO') {
                throw new domain_exception_1.BusinessRuleViolationException('Verified review requires a completed purchase order');
            }
            if (detail.productId !== productId) {
                throw new domain_exception_1.BusinessRuleViolationException('Order detail does not correspond to this product');
            }
            if (detail.review) {
                throw new domain_exception_1.BusinessRuleViolationException('A review has already been submitted for this purchase item');
            }
        }
        else {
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
    async moderateReview(reviewId, dto) {
        const review = await this.prisma.productReview.findUnique({
            where: { id: reviewId },
        });
        if (!review) {
            throw new domain_exception_1.EntityNotFoundException('ProductReview', reviewId.toString());
        }
        const updated = await this.prisma.productReview.update({
            where: { id: reviewId },
            data: { status: dto.status },
            include: { customer: true },
        });
        return this.mapToResponse(updated);
    }
    async listProductReviews(productId, query) {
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
        const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        for (const row of breakdownRows) {
            if (row.rating >= 1 && row.rating <= 5) {
                ratingBreakdown[row.rating] = row._count._all;
            }
        }
        const averageRating = agg._avg.rating ? Number(Number(agg._avg.rating).toFixed(1)) : 0;
        const mapped = items.map((r) => this.mapToResponse(r));
        const pageResp = new paginated_response_dto_1.PaginatedResponseDto(mapped, total, query.page, query.limit);
        return {
            ...pageResp,
            averageRating,
            totalReviews: agg._count._all,
            ratingBreakdown,
        };
    }
    async listAllReviews(query) {
        const where = {};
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
        return new paginated_response_dto_1.PaginatedResponseDto(mapped, total, query.page, query.limit);
    }
    mapToResponse(review) {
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
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map