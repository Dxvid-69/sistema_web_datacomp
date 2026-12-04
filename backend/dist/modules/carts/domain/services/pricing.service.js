"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderPricingService = exports.IgvPeru18TaxDecorator = exports.ShippingCostDecorator = exports.CouponDiscountDecorator = exports.ItemPromotionDiscountDecorator = exports.PriceCalculatorDecorator = exports.BaseCatalogPriceCalculator = void 0;
const money_vo_1 = require("../../../../shared/domain/value-objects/money.vo");
class BaseCatalogPriceCalculator {
    calculate(context) {
        let subtotalCents = 0;
        const calculatedItems = context.items.map((item) => {
            const unitPrice = new money_vo_1.Money(item.salePrice);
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
                itemDiscount: money_vo_1.Money.zero(),
                promotionId: undefined,
                itemSubtotal: lineSubtotal,
                itemTotal: lineSubtotal,
                includedTax: money_vo_1.Money.fromCents(taxCents),
            };
        });
        const subtotal = money_vo_1.Money.fromCents(subtotalCents);
        return {
            items: calculatedItems,
            subtotal,
            productDiscount: money_vo_1.Money.zero(),
            couponDiscount: money_vo_1.Money.zero(),
            totalDiscount: money_vo_1.Money.zero(),
            merchandiseTotal: subtotal,
            shippingCost: money_vo_1.Money.zero(),
            includedTax: money_vo_1.Money.zero(),
            total: subtotal,
        };
    }
}
exports.BaseCatalogPriceCalculator = BaseCatalogPriceCalculator;
class PriceCalculatorDecorator {
    wrapped;
    constructor(wrapped) {
        this.wrapped = wrapped;
    }
}
exports.PriceCalculatorDecorator = PriceCalculatorDecorator;
class ItemPromotionDiscountDecorator extends PriceCalculatorDecorator {
    calculate(context) {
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
                includedTax: money_vo_1.Money.fromCents(taxCents),
            };
        });
        const productDiscount = money_vo_1.Money.fromCents(productDiscountCents);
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
exports.ItemPromotionDiscountDecorator = ItemPromotionDiscountDecorator;
class CouponDiscountDecorator extends PriceCalculatorDecorator {
    calculate(context) {
        const current = this.wrapped.calculate(context);
        if (!context.coupon)
            return current;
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
exports.CouponDiscountDecorator = CouponDiscountDecorator;
class ShippingCostDecorator extends PriceCalculatorDecorator {
    calculate(context) {
        const current = this.wrapped.calculate(context);
        const shipping = new money_vo_1.Money(context.shippingCost || 0);
        return {
            ...current,
            shippingCost: shipping,
            total: current.merchandiseTotal.add(shipping),
        };
    }
}
exports.ShippingCostDecorator = ShippingCostDecorator;
class IgvPeru18TaxDecorator extends PriceCalculatorDecorator {
    calculate(context) {
        const current = this.wrapped.calculate(context);
        const totalTaxCents = Math.round(current.merchandiseTotal.cents - current.merchandiseTotal.cents / 1.18);
        return {
            ...current,
            includedTax: money_vo_1.Money.fromCents(totalTaxCents),
        };
    }
}
exports.IgvPeru18TaxDecorator = IgvPeru18TaxDecorator;
class OrderPricingService {
    static pipeline = new IgvPeru18TaxDecorator(new ShippingCostDecorator(new CouponDiscountDecorator(new ItemPromotionDiscountDecorator(new BaseCatalogPriceCalculator()))));
    static calculate(items, coupon, shippingCost = 0) {
        return this.pipeline.calculate({ items, coupon, shippingCost });
    }
}
exports.OrderPricingService = OrderPricingService;
//# sourceMappingURL=pricing.service.js.map