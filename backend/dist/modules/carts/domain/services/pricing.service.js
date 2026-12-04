"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderPricingService = void 0;
const money_vo_1 = require("../../../../shared/domain/value-objects/money.vo");
class OrderPricingService {
    static calculate(items, coupon, shippingCost = 0) {
        let subtotalCents = 0;
        let productDiscountCents = 0;
        const calculatedItems = items.map((item) => {
            const unitPrice = new money_vo_1.Money(item.salePrice);
            const lineSubtotal = unitPrice.multiply(item.quantity);
            subtotalCents += lineSubtotal.cents;
            const directPct = item.directDiscountPercentage || 0;
            const promoPct = item.promotionalDiscountPercentage || 0;
            const appliedPct = Math.max(directPct, promoPct);
            const appliedPromoId = promoPct > directPct ? item.promotionalId : undefined;
            const lineDiscount = lineSubtotal.percentage(appliedPct);
            productDiscountCents += lineDiscount.cents;
            const lineTotal = lineSubtotal.subtract(lineDiscount);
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
                includedTax: money_vo_1.Money.fromCents(taxCents),
            };
        });
        const subtotal = money_vo_1.Money.fromCents(subtotalCents);
        const productDiscount = money_vo_1.Money.fromCents(productDiscountCents);
        const afterProductDiscount = subtotal.subtract(productDiscount);
        let couponDiscount = money_vo_1.Money.zero();
        if (coupon) {
            if (afterProductDiscount.amount >= coupon.minimumPurchase) {
                couponDiscount = afterProductDiscount.percentage(coupon.discountPercentage);
            }
        }
        const totalDiscount = productDiscount.add(couponDiscount);
        const merchandiseTotal = subtotal.subtract(totalDiscount);
        const shipping = new money_vo_1.Money(shippingCost);
        const total = merchandiseTotal.add(shipping);
        const totalTaxCents = Math.round(merchandiseTotal.cents - merchandiseTotal.cents / 1.18);
        const includedTax = money_vo_1.Money.fromCents(totalTaxCents);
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
exports.OrderPricingService = OrderPricingService;
//# sourceMappingURL=pricing.service.js.map