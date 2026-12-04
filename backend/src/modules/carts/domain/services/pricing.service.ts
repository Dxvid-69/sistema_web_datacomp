import { Money } from '../../../../shared/domain/value-objects/money.vo';

export interface PricingItemInput {
  productId: bigint;
  productName: string;
  sku: string;
  quantity: number;
  salePrice: number;
  directDiscountPercentage: number;
  promotionalDiscountPercentage?: number;
  promotionalId?: bigint;
}

export interface PricingCouponInput {
  id: bigint;
  code: string;
  discountPercentage: number;
  minimumPurchase: number;
}

export interface CalculatedItem {
  productId: bigint;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: Money;
  appliedDiscountPercentage: number;
  itemDiscount: Money;
  promotionId?: bigint;
  itemSubtotal: Money;
  itemTotal: Money;
  includedTax: Money;
}

export interface PricingResult {
  items: CalculatedItem[];
  subtotal: Money;
  productDiscount: Money;
  couponDiscount: Money;
  totalDiscount: Money;
  merchandiseTotal: Money;
  shippingCost: Money;
  includedTax: Money;
  total: Money;
}

export interface PricingContext {
  items: PricingItemInput[];
  coupon?: PricingCouponInput;
  shippingCost: number;
}

/**
 * Patrón GoF: Decorator.
 * Permite encadenar capas independientes de cálculo comercial
 * (base catálogo -> promociones por producto -> cupón -> envío -> IGV 18%).
 */
export interface PriceCalculator {
  calculate(context: PricingContext): PricingResult;
}

export class BaseCatalogPriceCalculator implements PriceCalculator {
  calculate(context: PricingContext): PricingResult {
    let subtotalCents = 0;
    const calculatedItems: CalculatedItem[] = context.items.map((item) => {
      const unitPrice = new Money(item.salePrice);
      const lineSubtotal = unitPrice.multiply(item.quantity);
      subtotalCents += lineSubtotal.cents;

      const taxCents = Math.round(lineSubtotal.cents - lineSubtotal.cents / 1.18);
      return {
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice,
        appliedDiscountPercentage: 0,
        itemDiscount: Money.zero(),
        promotionId: undefined,
        itemSubtotal: lineSubtotal,
        itemTotal: lineSubtotal,
        includedTax: Money.fromCents(taxCents),
      };
    });

    const subtotal = Money.fromCents(subtotalCents);
    return {
      items: calculatedItems,
      subtotal,
      productDiscount: Money.zero(),
      couponDiscount: Money.zero(),
      totalDiscount: Money.zero(),
      merchandiseTotal: subtotal,
      shippingCost: Money.zero(),
      includedTax: Money.zero(),
      total: subtotal,
    };
  }
}

export abstract class PriceCalculatorDecorator implements PriceCalculator {
  constructor(protected readonly wrapped: PriceCalculator) {}
  abstract calculate(context: PricingContext): PricingResult;
}

export class ItemPromotionDiscountDecorator extends PriceCalculatorDecorator {
  calculate(context: PricingContext): PricingResult {
    const base = this.wrapped.calculate(context);
    let productDiscountCents = 0;

    const updatedItems = base.items.map((calcItem, idx) => {
      const raw = context.items[idx];
      const directPct = raw.directDiscountPercentage || 0;
      const promoPct = raw.promotionalDiscountPercentage || 0;
      const appliedPct = Math.max(directPct, promoPct);
      const appliedPromoId = promoPct > directPct ? raw.promotionalId : undefined;

      const lineDiscount = calcItem.itemSubtotal.percentage(appliedPct);
      productDiscountCents += lineDiscount.cents;

      const lineTotal = calcItem.itemSubtotal.subtract(lineDiscount);
      const taxCents = Math.round(lineTotal.cents - lineTotal.cents / 1.18);

      return {
        ...calcItem,
        appliedDiscountPercentage: appliedPct,
        itemDiscount: lineDiscount,
        promotionId: appliedPromoId,
        itemTotal: lineTotal,
        includedTax: Money.fromCents(taxCents),
      };
    });

    const productDiscount = Money.fromCents(productDiscountCents);
    const merchandiseTotal = base.subtotal.subtract(productDiscount);

    return {
      ...base,
      items: updatedItems,
      productDiscount,
      totalDiscount: productDiscount,
      merchandiseTotal,
      total: merchandiseTotal,
    };
  }
}

export class CouponDiscountDecorator extends PriceCalculatorDecorator {
  calculate(context: PricingContext): PricingResult {
    const current = this.wrapped.calculate(context);
    if (!context.coupon) return current;

    const afterProductDiscount = current.subtotal.subtract(current.productDiscount);
    if (afterProductDiscount.amount < context.coupon.minimumPurchase) {
      return current;
    }

    const couponDiscount = afterProductDiscount.percentage(context.coupon.discountPercentage);
    const totalDiscount = current.productDiscount.add(couponDiscount);
    const merchandiseTotal = current.subtotal.subtract(totalDiscount);

    return {
      ...current,
      couponDiscount,
      totalDiscount,
      merchandiseTotal,
      total: merchandiseTotal,
    };
  }
}

export class ShippingCostDecorator extends PriceCalculatorDecorator {
  calculate(context: PricingContext): PricingResult {
    const current = this.wrapped.calculate(context);
    const shipping = new Money(context.shippingCost || 0);
    return {
      ...current,
      shippingCost: shipping,
      total: current.merchandiseTotal.add(shipping),
    };
  }
}

export class IgvPeru18TaxDecorator extends PriceCalculatorDecorator {
  calculate(context: PricingContext): PricingResult {
    const current = this.wrapped.calculate(context);
    const totalTaxCents = Math.round(
      current.merchandiseTotal.cents - current.merchandiseTotal.cents / 1.18,
    );
    return {
      ...current,
      includedTax: Money.fromCents(totalTaxCents),
    };
  }
}

export class OrderPricingService {
  private static readonly pipeline: PriceCalculator = new IgvPeru18TaxDecorator(
    new ShippingCostDecorator(
      new CouponDiscountDecorator(
        new ItemPromotionDiscountDecorator(new BaseCatalogPriceCalculator()),
      ),
    ),
  );

  static calculate(
    items: PricingItemInput[],
    coupon?: PricingCouponInput,
    shippingCost: number = 0,
  ): PricingResult {
    return this.pipeline.calculate({ items, coupon, shippingCost });
  }
}
