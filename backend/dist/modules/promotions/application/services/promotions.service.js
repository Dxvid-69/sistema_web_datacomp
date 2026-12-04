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
exports.PromotionsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const money_vo_1 = require("../../../../shared/domain/value-objects/money.vo");
let PromotionsService = class PromotionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createPromotion(dto) {
        const productId = BigInt(dto.productId);
        const product = await this.prisma.product.findUnique({ where: { id: productId } });
        if (!product)
            throw new common_1.NotFoundException('Producto no encontrado.');
        const startsAt = new Date(dto.startsAt);
        const endsAt = new Date(dto.endsAt);
        if (endsAt <= startsAt) {
            throw new common_1.BadRequestException('La fecha de fin debe ser posterior a la fecha de inicio.');
        }
        try {
            const promo = await this.prisma.productPromotion.create({
                data: {
                    productId,
                    name: dto.name.trim(),
                    description: dto.description?.trim(),
                    discountPercentage: new client_1.Prisma.Decimal(dto.discountPercentage),
                    startsAt,
                    endsAt,
                    active: true,
                },
            });
            return this.toPromoResponse(promo);
        }
        catch (error) {
            if (error.message && error.message.includes('excl_promociones_solapadas')) {
                throw new common_1.ConflictException('Ya existe una promoción activa superpuesta en las fechas indicadas para este producto.');
            }
            throw error;
        }
    }
    async listActivePromotions() {
        const now = new Date();
        const promos = await this.prisma.productPromotion.findMany({
            where: {
                active: true,
                startsAt: { lte: now },
                endsAt: { gt: now },
            },
            orderBy: { startsAt: 'asc' },
        });
        return promos.map((p) => this.toPromoResponse(p));
    }
    async createCoupon(dto) {
        const code = dto.code.trim().toUpperCase();
        const existing = await this.prisma.coupon.findUnique({ where: { code } });
        if (existing)
            throw new common_1.ConflictException(`El código de cupón '${code}' ya existe.`);
        const startDate = dto.startDate ? new Date(dto.startDate) : null;
        const endDate = dto.endDate ? new Date(dto.endDate) : null;
        if (startDate && endDate && endDate <= startDate) {
            throw new common_1.BadRequestException('La fecha de fin debe ser posterior a la fecha de inicio.');
        }
        const coupon = await this.prisma.coupon.create({
            data: {
                code,
                discountPercentage: new client_1.Prisma.Decimal(dto.discountPercentage),
                minimumPurchase: new client_1.Prisma.Decimal(dto.minimumPurchase ?? 0),
                maxUses: dto.maxUses ?? null,
                startDate,
                endDate,
                active: true,
            },
        });
        return this.toCouponResponse(coupon, 0);
    }
    async validateCoupon(dto) {
        const code = dto.code.trim().toUpperCase();
        const coupon = await this.prisma.coupon.findUnique({ where: { code } });
        if (!coupon || !coupon.active) {
            throw new common_1.BadRequestException('El cupón ingresado no es válido o está inactivo.');
        }
        const now = new Date();
        if (coupon.startDate && now < coupon.startDate) {
            throw new common_1.BadRequestException('El cupón aún no se encuentra vigente.');
        }
        if (coupon.endDate && now > coupon.endDate) {
            throw new common_1.BadRequestException('El cupón ha expirado.');
        }
        const subtotal = new money_vo_1.Money(dto.subtotal);
        const minPurchase = new money_vo_1.Money(coupon.minimumPurchase.toString());
        if (subtotal.isLessThan(minPurchase)) {
            throw new common_1.BadRequestException(`El cupón requiere una compra mínima de S/ ${minPurchase.toString()} (Subtotal actual: S/ ${subtotal.toString()}).`);
        }
        const uses = await this.prisma.order.count({
            where: {
                couponId: coupon.id,
                status: { in: ['PENDIENTE', 'CONFIRMADO', 'COMPLETADO'] },
            },
        });
        if (coupon.maxUses !== null && uses >= coupon.maxUses) {
            throw new common_1.BadRequestException('El cupón ha alcanzado el límite máximo de usos disponibles.');
        }
        const discountPercentage = parseFloat(coupon.discountPercentage.toString());
        const discountAmount = subtotal.percentage(discountPercentage);
        return {
            id: coupon.id.toString(),
            code: coupon.code,
            discountPercentage,
            discountAmount: discountAmount.toString(),
            minimumPurchase: minPurchase.toString(),
            isValid: true,
        };
    }
    async listCoupons() {
        const coupons = await this.prisma.coupon.findMany({
            orderBy: { id: 'desc' },
            include: {
                orders: {
                    where: { status: { in: ['PENDIENTE', 'CONFIRMADO', 'COMPLETADO'] } },
                    select: { id: true },
                },
            },
        });
        return coupons.map((c) => this.toCouponResponse(c, c.orders.length));
    }
    async listAllPromotions() {
        const promos = await this.prisma.productPromotion.findMany({
            include: { product: { select: { id: true, sku: true, name: true } } },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        });
        return promos.map((p) => ({
            ...this.toPromoResponse(p),
            productSku: p.product?.sku ?? '',
            productName: p.product?.name ?? '',
            createdAt: p.createdAt?.toISOString?.() ?? undefined,
        }));
    }
    async updatePromotion(id, dto) {
        const existing = await this.prisma.productPromotion.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Promoción no encontrada.');
        const updated = await this.prisma.productPromotion.update({
            where: { id },
            data: {
                name: dto.name?.trim(),
                description: dto.description !== undefined ? dto.description?.trim() : undefined,
                discountPercentage: dto.discountPercentage !== undefined ? dto.discountPercentage : undefined,
                startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
                endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
                active: dto.active,
            },
            include: { product: { select: { id: true, sku: true, name: true } } },
        });
        return {
            ...this.toPromoResponse(updated),
            productSku: updated.product?.sku ?? '',
            productName: updated.product?.name ?? '',
        };
    }
    async updateCoupon(id, dto) {
        const existing = await this.prisma.coupon.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('Cupón no encontrado.');
        const updated = await this.prisma.coupon.update({
            where: { id },
            data: {
                code: dto.code?.trim().toUpperCase(),
                discountPercentage: dto.discountPercentage !== undefined ? dto.discountPercentage : undefined,
                minimumPurchase: dto.minimumPurchase !== undefined ? dto.minimumPurchase : undefined,
                maxUses: dto.maxUses !== undefined ? dto.maxUses : undefined,
                startDate: dto.startDate !== undefined ? (dto.startDate ? new Date(dto.startDate) : null) : undefined,
                endDate: dto.endDate !== undefined ? (dto.endDate ? new Date(dto.endDate) : null) : undefined,
                active: dto.active,
            },
            include: {
                orders: {
                    where: { status: { in: ['PENDIENTE', 'CONFIRMADO', 'COMPLETADO'] } },
                    select: { id: true },
                },
            },
        });
        return this.toCouponResponse(updated, updated.orders.length);
    }
    async deactivateCoupon(id) {
        const coupon = await this.prisma.coupon.findUnique({ where: { id } });
        if (!coupon)
            throw new common_1.NotFoundException('Cupón no encontrado.');
        await this.prisma.coupon.update({
            where: { id },
            data: { active: false },
        });
        return { message: `Cupón '${coupon.code}' desactivado.` };
    }
    toPromoResponse(p) {
        return {
            id: p.id.toString(),
            productId: p.productId.toString(),
            name: p.name,
            description: p.description,
            discountPercentage: p.discountPercentage.toString(),
            startsAt: p.startsAt.toISOString(),
            endsAt: p.endsAt.toISOString(),
            active: p.active,
        };
    }
    toCouponResponse(c, currentUses) {
        return {
            id: c.id.toString(),
            code: c.code,
            discountPercentage: c.discountPercentage.toString(),
            minimumPurchase: c.minimumPurchase.toString(),
            maxUses: c.maxUses,
            currentUses,
            active: c.active,
            startDate: c.startDate ? c.startDate.toISOString() : null,
            endDate: c.endDate ? c.endDate.toISOString() : null,
        };
    }
};
exports.PromotionsService = PromotionsService;
exports.PromotionsService = PromotionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PromotionsService);
//# sourceMappingURL=promotions.service.js.map