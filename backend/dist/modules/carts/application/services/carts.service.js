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
exports.CartsService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const pricing_service_1 = require("../../domain/services/pricing.service");
let CartsService = class CartsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrCreateCart(customerId, guestToken) {
        if (customerId) {
            let cart = await this.prisma.cart.findFirst({
                where: { customerId, status: 'ACTIVO' },
            });
            if (!cart) {
                try {
                    cart = await this.prisma.cart.create({
                        data: { customerId, status: 'ACTIVO' },
                    });
                }
                catch (err) {
                    if (err?.code === 'P2002' || String(err?.message || '').includes('Unique constraint')) {
                        cart = await this.prisma.cart.findFirst({
                            where: { customerId, status: 'ACTIVO' },
                        });
                    }
                    if (!cart) {
                        throw err;
                    }
                }
            }
            return { id: cart.id };
        }
        if (guestToken) {
            const cart = await this.prisma.cart.findUnique({
                where: { guestToken },
            });
            if (cart && cart.status === 'ACTIVO') {
                return { id: cart.id, guestToken: cart.guestToken };
            }
        }
        const token = guestToken || (0, crypto_1.randomUUID)();
        try {
            const cart = await this.prisma.cart.create({
                data: { guestToken: token, status: 'ACTIVO' },
            });
            return { id: cart.id, guestToken: token };
        }
        catch (err) {
            if (err?.code === 'P2002' || String(err?.message || '').includes('Unique constraint')) {
                const existing = await this.prisma.cart.findUnique({
                    where: { guestToken: token },
                });
                if (existing && existing.status === 'ACTIVO') {
                    return { id: existing.id, guestToken: existing.guestToken };
                }
            }
            throw err;
        }
    }
    async addItem(cartId, productId, quantity) {
        const cart = await this.ensureActiveCart(cartId);
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            include: { inventory: true },
        });
        if (!product || product.status !== 'ACTIVO') {
            throw new domain_exception_1.EntityNotFoundException('Product', productId.toString());
        }
        const availableStock = product.inventory
            ? product.inventory.stock - product.inventory.reservedStock
            : 0;
        if (availableStock < quantity) {
            throw new domain_exception_1.BusinessRuleViolationException(`Insufficient available stock for product ${product.name}. Available: ${availableStock}, requested: ${quantity}`);
        }
        const existingItem = await this.prisma.cartItem.findUnique({
            where: {
                cartId_productId: { cartId: cart.id, productId },
            },
        });
        if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;
            if (newQuantity > availableStock) {
                throw new domain_exception_1.BusinessRuleViolationException(`Cannot add ${quantity} more items. Total requested ${newQuantity} exceeds available stock of ${availableStock}`);
            }
            await this.prisma.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: newQuantity },
            });
        }
        else {
            try {
                await this.prisma.cartItem.create({
                    data: {
                        cartId: cart.id,
                        productId,
                        quantity,
                    },
                });
            }
            catch (err) {
                if (err?.code === 'P2002' || String(err?.message || '').includes('Unique constraint')) {
                    const racedItem = await this.prisma.cartItem.findUnique({
                        where: { cartId_productId: { cartId: cart.id, productId } },
                    });
                    if (racedItem) {
                        const newQuantity = Math.min(availableStock, racedItem.quantity + quantity);
                        await this.prisma.cartItem.update({
                            where: { id: racedItem.id },
                            data: { quantity: newQuantity },
                        });
                    }
                    else {
                        throw err;
                    }
                }
                else {
                    throw err;
                }
            }
        }
        await this.prisma.cart.update({
            where: { id: cart.id },
            data: { updatedAt: new Date() },
        });
        return this.getCartSummary(cart.id);
    }
    async updateItem(cartId, cartItemId, quantity) {
        const cart = await this.ensureActiveCart(cartId);
        const item = await this.prisma.cartItem.findUnique({
            where: { id: cartItemId },
            include: { product: { include: { inventory: true } } },
        });
        if (!item || item.cartId !== cart.id) {
            throw new domain_exception_1.EntityNotFoundException('CartItem', cartItemId.toString());
        }
        const availableStock = item.product.inventory
            ? item.product.inventory.stock - item.product.inventory.reservedStock
            : 0;
        if (availableStock < quantity) {
            throw new domain_exception_1.BusinessRuleViolationException(`Insufficient available stock. Available: ${availableStock}, requested: ${quantity}`);
        }
        await this.prisma.cartItem.update({
            where: { id: item.id },
            data: { quantity },
        });
        await this.prisma.cart.update({
            where: { id: cart.id },
            data: { updatedAt: new Date() },
        });
        return this.getCartSummary(cart.id);
    }
    async removeItem(cartId, cartItemId) {
        const cart = await this.ensureActiveCart(cartId);
        const item = await this.prisma.cartItem.findUnique({
            where: { id: cartItemId },
        });
        if (!item || item.cartId !== cart.id) {
            return this.getCartSummary(cart.id);
        }
        await this.prisma.cartItem.deleteMany({
            where: { id: item.id, cartId: cart.id },
        });
        await this.prisma.cart.update({
            where: { id: cart.id },
            data: { updatedAt: new Date() },
        });
        return this.getCartSummary(cart.id);
    }
    async mergeGuestCart(customerId, guestToken) {
        const guestCart = await this.prisma.cart.findUnique({
            where: { guestToken },
            include: { items: true },
        });
        if (!guestCart || guestCart.status !== 'ACTIVO' || guestCart.items.length === 0) {
            const customerCart = await this.getOrCreateCart(customerId);
            return this.getCartSummary(customerCart.id);
        }
        const customerCartInfo = await this.getOrCreateCart(customerId);
        const customerCartId = customerCartInfo.id;
        for (const item of guestCart.items) {
            await this.prisma.cartItem.upsert({
                where: {
                    cartId_productId: { cartId: customerCartId, productId: item.productId },
                },
                update: {
                    quantity: { increment: item.quantity },
                },
                create: {
                    cartId: customerCartId,
                    productId: item.productId,
                    quantity: item.quantity,
                },
            });
        }
        await this.prisma.cart.update({
            where: { id: guestCart.id },
            data: { status: 'ABANDONADO' },
        });
        return this.getCartSummary(customerCartId);
    }
    async getCartSummary(cartId, couponCode) {
        const cart = await this.prisma.cart.findUnique({
            where: { id: cartId },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                inventory: true,
                                images: { orderBy: { position: 'asc' }, take: 1 },
                                promotions: {
                                    where: {
                                        active: true,
                                        startsAt: { lte: new Date() },
                                        endsAt: { gt: new Date() },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        if (!cart) {
            throw new domain_exception_1.EntityNotFoundException('Cart', cartId.toString());
        }
        let couponInput;
        if (couponCode) {
            const now = new Date();
            const coupon = await this.prisma.coupon.findUnique({
                where: { code: couponCode.trim().toUpperCase() },
                include: {
                    _count: {
                        select: {
                            orders: true,
                        },
                    },
                },
            });
            if (coupon &&
                coupon.active &&
                (!coupon.startDate || coupon.startDate <= now) &&
                (!coupon.endDate || coupon.endDate > now) &&
                (coupon.maxUses === null || (coupon._count?.orders ?? 0) < coupon.maxUses)) {
                couponInput = {
                    id: coupon.id,
                    code: coupon.code,
                    discountPercentage: Number(coupon.discountPercentage),
                    minimumPurchase: Number(coupon.minimumPurchase),
                };
            }
        }
        const pricingItems = cart.items.map((item) => {
            const activePromo = item.product.promotions[0];
            return {
                productId: item.productId,
                productName: item.product.name,
                sku: item.product.sku,
                quantity: item.quantity,
                salePrice: Number(item.product.salePrice),
                directDiscountPercentage: Number(item.product.discount),
                promotionalDiscountPercentage: activePromo ? Number(activePromo.discountPercentage) : undefined,
                promotionalId: activePromo ? activePromo.id : undefined,
            };
        });
        const pricingResult = pricing_service_1.OrderPricingService.calculate(pricingItems, couponInput);
        const itemsDto = cart.items.map((item) => {
            const calculated = pricingResult.items.find((ci) => ci.productId === item.productId);
            const availableStock = item.product.inventory
                ? item.product.inventory.stock - item.product.inventory.reservedStock
                : 0;
            return {
                id: item.id.toString(),
                productId: item.productId.toString(),
                productName: item.product.name,
                sku: item.product.sku,
                imagen_url: item.product.imageUrl ?? item.product.images[0]?.url ?? null,
                mainImageUrl: item.product.imageUrl ?? item.product.images[0]?.url,
                quantity: item.quantity,
                unitPrice: calculated.unitPrice.toString(),
                discountPercentage: calculated.appliedDiscountPercentage,
                discountAmount: calculated.itemDiscount.toString(),
                totalPrice: calculated.itemTotal.toString(),
                availableStock,
            };
        });
        return {
            id: cart.id.toString(),
            guestToken: cart.guestToken ?? undefined,
            status: cart.status,
            items: itemsDto,
            totalItems: cart.items.reduce((acc, it) => acc + it.quantity, 0),
            subtotal: pricingResult.subtotal.toString(),
            productDiscount: pricingResult.productDiscount.toString(),
            couponDiscount: pricingResult.couponDiscount.toString(),
            totalDiscount: pricingResult.totalDiscount.toString(),
            total: pricingResult.total.toString(),
            includedTax: pricingResult.includedTax.toString(),
        };
    }
    async ensureActiveCart(cartId) {
        const cart = await this.prisma.cart.findUnique({ where: { id: cartId } });
        if (!cart) {
            throw new domain_exception_1.EntityNotFoundException('Cart', cartId.toString());
        }
        if (cart.status !== 'ACTIVO') {
            throw new domain_exception_1.BusinessRuleViolationException(`Cart ${cartId} is not in ACTIVO status`);
        }
        return cart;
    }
};
exports.CartsService = CartsService;
exports.CartsService = CartsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CartsService);
//# sourceMappingURL=carts.service.js.map