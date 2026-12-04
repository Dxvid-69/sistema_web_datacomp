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
export declare class OrderPricingService {
    static calculate(items: PricingItemInput[], coupon?: PricingCouponInput, shippingCost?: number): PricingResult;
}
