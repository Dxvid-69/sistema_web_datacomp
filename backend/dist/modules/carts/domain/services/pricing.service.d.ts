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
export interface PriceCalculator {
    calculate(context: PricingContext): PricingResult;
}
export declare class BaseCatalogPriceCalculator implements PriceCalculator {
    calculate(context: PricingContext): PricingResult;
}
export declare abstract class PriceCalculatorDecorator implements PriceCalculator {
    protected readonly wrapped: PriceCalculator;
    constructor(wrapped: PriceCalculator);
    abstract calculate(context: PricingContext): PricingResult;
}
export declare class ItemPromotionDiscountDecorator extends PriceCalculatorDecorator {
    calculate(context: PricingContext): PricingResult;
}
export declare class CouponDiscountDecorator extends PriceCalculatorDecorator {
    calculate(context: PricingContext): PricingResult;
}
export declare class ShippingCostDecorator extends PriceCalculatorDecorator {
    calculate(context: PricingContext): PricingResult;
}
export declare class IgvPeru18TaxDecorator extends PriceCalculatorDecorator {
    calculate(context: PricingContext): PricingResult;
}
export declare class OrderPricingService {
    private static readonly pipeline;
    static calculate(items: PricingItemInput[], coupon?: PricingCouponInput, shippingCost?: number): PricingResult;
}
