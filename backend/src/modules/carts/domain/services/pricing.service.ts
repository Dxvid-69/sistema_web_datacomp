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

export class OrderPricingService {
  static calculate(
    items: PricingItemInput[],
    coupon?: PricingCouponInput,
    shippingCost: number = 0,
  ): PricingResult {
    let subtotalCents = 0;
    let productDiscountCents = 0;

    const calculatedItems: CalculatedItem[] = items.map((item) => {
      const unitPrice = new Money(item.salePrice);
      const lineSubtotal = unitPrice.multiply(item.quantity);
      subtotalCents += lineSubtotal.cents;

      // Pick highest discount between direct product discount and promotional discount
      const directPct = item.directDiscountPercentage || 0;
      const promoPct = item.promotionalDiscountPercentage || 0;
      const appliedPct = Math.max(directPct, promoPct);
      const appliedPromoId = promoPct > directPct ? item.promotionalId : undefined;

      const lineDiscount = lineSubtotal.percentage(appliedPct);
      productDiscountCents += lineDiscount.cents;

      const lineTotal = lineSubtotal.subtract(lineDiscount);
      // IGV included (18%): tax = total - total / 1.18
      const taxCents = Math.round(lineTotal.cents - lineTotal.cents / 1.18);

      return {
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice,
        appliedDiscountPercentage: appliedPct,
        itemDiscount: lineDiscount,
        promotionId: appliedPromoId,
        itemSubtotal: lineSubtotal,
        itemTotal: lineTotal,
        includedTax: Money.fromCents(taxCents),
      };
    });

    const subtotal = Money.fromCents(subtotalCents);
    const productDiscount = Money.fromCents(productDiscountCents);
    const afterProductDiscount = subtotal.subtract(productDiscount);

    let couponDiscount = Money.zero();
    if (coupon) {
      if (afterProductDiscount.amount >= coupon.minimumPurchase) {
        couponDiscount = afterProductDiscount.percentage(coupon.discountPercentage);
      }
    }

    const totalDiscount = productDiscount.add(couponDiscount);
    const merchandiseTotal = subtotal.subtract(totalDiscount);
    const shipping = new Money(shippingCost);
    const total = merchandiseTotal.add(shipping);

    // Tax calculation on total merchandise (IGV 18% included)
    const totalTaxCents = Math.round(merchandiseTotal.cents - merchandiseTotal.cents / 1.18);
    const includedTax = Money.fromCents(totalTaxCents);

    return {
      items: calculatedItems,
      subtotal,
      productDiscount,
      couponDiscount,
      totalDiscount,
      merchandiseTotal,
      shippingCost: shipping,
      includedTax,
      total,
    };
  }
}
