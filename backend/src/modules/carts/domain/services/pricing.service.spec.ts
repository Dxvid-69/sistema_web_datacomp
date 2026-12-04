import { describe, expect, it } from 'vitest';
import { Money } from '../../../../shared/domain/value-objects/money.vo';
import {
  OrderPricingService,
  PricingCouponInput,
  PricingItemInput,
} from './pricing.service';

describe('OrderPricingService', () => {
  it('should calculate base items with direct discount and included 18% IGV', () => {
    const items: PricingItemInput[] = [
      {
        productId: 1n,
        productName: 'Monitor Gamer 27"',
        sku: 'MON-27-144',
        quantity: 2,
        salePrice: 1000,
        directDiscountPercentage: 10, // 10% direct discount
      },
    ];

    const result = OrderPricingService.calculate(items);

    // Subtotal: 2 * 1000 = 2000.00
    expect(result.subtotal.amount).toBe(2000);
    // Product discount: 10% of 2000 = 200.00
    expect(result.productDiscount.amount).toBe(200);
    expect(result.couponDiscount.amount).toBe(0);
    expect(result.totalDiscount.amount).toBe(200);
    // Total merchandise: 2000 - 200 = 1800.00
    expect(result.merchandiseTotal.amount).toBe(1800);
    expect(result.total.amount).toBe(1800);

    // Included IGV: 1800 - (1800 / 1.18) = 1800 - 1525.4237... = 274.58
    expect(result.includedTax.amount).toBe(274.58);
  });

  it('should pick the higher discount between direct and promotional discount', () => {
    const items: PricingItemInput[] = [
      {
        productId: 2n,
        productName: 'Teclado Mecánico',
        sku: 'KB-MEC-RGB',
        quantity: 1,
        salePrice: 200,
        directDiscountPercentage: 5,
        promotionalDiscountPercentage: 20, // Higher than direct
        promotionalId: 10n,
      },
    ];

    const result = OrderPricingService.calculate(items);

    expect(result.items[0].appliedDiscountPercentage).toBe(20);
    expect(result.items[0].promotionId).toBe(10n);
    expect(result.productDiscount.amount).toBe(40);
    expect(result.total.amount).toBe(160);
  });

  it('should apply coupon discount on net merchandise when minimum purchase is met', () => {
    const items: PricingItemInput[] = [
      {
        productId: 3n,
        productName: 'Mouse Gamer',
        sku: 'MOU-RGB-01',
        quantity: 1,
        salePrice: 500,
        directDiscountPercentage: 0,
      },
    ];

    const coupon: PricingCouponInput = {
      id: 1n,
      code: 'DESC10',
      discountPercentage: 10,
      minimumPurchase: 300,
    };

    const result = OrderPricingService.calculate(items, coupon);

    expect(result.subtotal.amount).toBe(500);
    expect(result.couponDiscount.amount).toBe(50);
    expect(result.total.amount).toBe(450);
  });

  it('should ignore coupon if minimum purchase threshold is not met', () => {
    const items: PricingItemInput[] = [
      {
        productId: 3n,
        productName: 'Mouse Gamer',
        sku: 'MOU-RGB-01',
        quantity: 1,
        salePrice: 150,
        directDiscountPercentage: 0,
      },
    ];

    const coupon: PricingCouponInput = {
      id: 1n,
      code: 'MIN500',
      discountPercentage: 15,
      minimumPurchase: 500,
    };

    const result = OrderPricingService.calculate(items, coupon);

    expect(result.couponDiscount.amount).toBe(0);
    expect(result.total.amount).toBe(150);
  });

  it('should accurately include shipping cost in final total', () => {
    const items: PricingItemInput[] = [
      {
        productId: 4n,
        productName: 'Headset Gamer',
        sku: 'AUD-GAM-71',
        quantity: 1,
        salePrice: 200,
        directDiscountPercentage: 0,
      },
    ];

    const result = OrderPricingService.calculate(items, undefined, 25.5);

    expect(result.subtotal.amount).toBe(200);
    expect(result.shippingCost.amount).toBe(25.5);
    expect(result.total.amount).toBe(225.5);
  });
});
