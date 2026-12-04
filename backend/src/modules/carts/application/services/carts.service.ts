import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  EntityNotFoundException,
  ValidationException,
  BusinessRuleViolationException,
} from '../../../../shared/domain/exceptions/domain.exception';
import {
  OrderPricingService,
  PricingItemInput,
  PricingCouponInput,
} from '../../domain/services/pricing.service';
import { CartSummaryResponseDto, CartItemResponseDto } from '../../presentation/dto/carts.dto';

@Injectable()
export class CartsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateCart(customerId?: bigint, guestToken?: string): Promise<{ id: bigint; guestToken?: string }> {
    if (customerId) {
      let cart = await this.prisma.cart.findFirst({
        where: { customerId, status: 'ACTIVO' },
      });
      if (!cart) {
        try {
          cart = await this.prisma.cart.create({
            data: { customerId, status: 'ACTIVO' },
          });
        } catch (err: any) {
          // Handle concurrent POST /carts race condition on unique active cart per customer (P2002)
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
        return { id: cart.id, guestToken: cart.guestToken! };
      }
    }

    const token = guestToken || randomUUID();
    try {
      const cart = await this.prisma.cart.create({
        data: { guestToken: token, status: 'ACTIVO' },
      });
      return { id: cart.id, guestToken: token };
    } catch (err: any) {
      if (err?.code === 'P2002' || String(err?.message || '').includes('Unique constraint')) {
        const existing = await this.prisma.cart.findUnique({
          where: { guestToken: token },
        });
        if (existing && existing.status === 'ACTIVO') {
          return { id: existing.id, guestToken: existing.guestToken! };
        }
      }
      throw err;
    }
  }

  async addItem(
    cartId: bigint,
    productId: bigint,
    quantity: number,
  ): Promise<CartSummaryResponseDto> {
    const cart = await this.ensureActiveCart(cartId);

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { inventory: true },
    });

    if (!product || product.status !== 'ACTIVO') {
      throw new EntityNotFoundException('Product', productId.toString());
    }

    const availableStock = product.inventory
      ? product.inventory.stock - product.inventory.reservedStock
      : 0;

    if (availableStock < quantity) {
      throw new BusinessRuleViolationException(
        `Insufficient available stock for product ${product.name}. Available: ${availableStock}, requested: ${quantity}`,
      );
    }

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: { cartId: cart.id, productId },
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > availableStock) {
        throw new BusinessRuleViolationException(
          `Cannot add ${quantity} more items. Total requested ${newQuantity} exceeds available stock of ${availableStock}`,
        );
      }
      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      try {
        await this.prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId,
            quantity,
          },
        });
      } catch (err: any) {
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
          } else {
            throw err;
          }
        } else {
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

  async updateItem(
    cartId: bigint,
    cartItemId: bigint,
    quantity: number,
  ): Promise<CartSummaryResponseDto> {
    const cart = await this.ensureActiveCart(cartId);

    const item = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { product: { include: { inventory: true } } },
    });

    if (!item || item.cartId !== cart.id) {
      throw new EntityNotFoundException('CartItem', cartItemId.toString());
    }

    const availableStock = item.product.inventory
      ? item.product.inventory.stock - item.product.inventory.reservedStock
      : 0;

    if (availableStock < quantity) {
      throw new BusinessRuleViolationException(
        `Insufficient available stock. Available: ${availableStock}, requested: ${quantity}`,
      );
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

  async removeItem(cartId: bigint, cartItemId: bigint): Promise<CartSummaryResponseDto> {
    const cart = await this.ensureActiveCart(cartId);

    const item = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!item || item.cartId !== cart.id) {
      // Idempotent removal: if item was already deleted by a rapid double-click, return current cart summary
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

  async mergeGuestCart(customerId: bigint, guestToken: string): Promise<CartSummaryResponseDto> {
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

  async getCartSummary(cartId: bigint, couponCode?: string): Promise<CartSummaryResponseDto> {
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
      throw new EntityNotFoundException('Cart', cartId.toString());
    }

    let couponInput: PricingCouponInput | undefined;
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

      if (
        coupon &&
        coupon.active &&
        (!coupon.startDate || coupon.startDate <= now) &&
        (!coupon.endDate || coupon.endDate > now) &&
        (coupon.maxUses === null || (coupon._count?.orders ?? 0) < coupon.maxUses)
      ) {
        couponInput = {
          id: coupon.id,
          code: coupon.code,
          discountPercentage: Number(coupon.discountPercentage),
          minimumPurchase: Number(coupon.minimumPurchase),
        };
      }
    }

    const pricingItems: PricingItemInput[] = cart.items.map((item) => {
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

    const pricingResult = OrderPricingService.calculate(pricingItems, couponInput);

    const itemsDto: CartItemResponseDto[] = cart.items.map((item) => {
      const calculated = pricingResult.items.find((ci) => ci.productId === item.productId)!;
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

  private async ensureActiveCart(cartId: bigint) {
    const cart = await this.prisma.cart.findUnique({ where: { id: cartId } });
    if (!cart) {
      throw new EntityNotFoundException('Cart', cartId.toString());
    }
    if (cart.status !== 'ACTIVO') {
      throw new BusinessRuleViolationException(`Cart ${cartId} is not in ACTIVO status`);
    }
    return cart;
  }
}
