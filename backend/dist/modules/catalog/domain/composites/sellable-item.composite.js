"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductBundleComposite = exports.SingleProductItem = void 0;
class SingleProductItem {
    sku;
    name;
    unitPrice;
    availableStock;
    weightKg;
    constructor(sku, name, unitPrice, availableStock, weightKg = 0) {
        this.sku = sku;
        this.name = name;
        this.unitPrice = unitPrice;
        this.availableStock = availableStock;
        this.weightKg = weightKg;
    }
    getPrice() {
        return Number(this.unitPrice.toFixed(2));
    }
    getAvailableStock() {
        return Math.max(0, this.availableStock);
    }
    getTotalWeightKg() {
        return Number(Math.max(0, this.weightKg).toFixed(3));
    }
    flattenComponents() {
        return [{ sku: this.sku, name: this.name, quantity: 1 }];
    }
}
exports.SingleProductItem = SingleProductItem;
class ProductBundleComposite {
    sku;
    name;
    bundleDiscountPercent;
    children = [];
    constructor(sku, name, bundleDiscountPercent = 0) {
        this.sku = sku;
        this.name = name;
        this.bundleDiscountPercent = bundleDiscountPercent;
    }
    add(item, quantity = 1) {
        if (quantity <= 0) {
            throw new Error('La cantidad de un componente en el combo debe ser mayor a cero.');
        }
        this.children.push({ item, quantity });
        return this;
    }
    getPrice() {
        const rawSum = this.children.reduce((sum, entry) => sum + entry.item.getPrice() * entry.quantity, 0);
        const discountFactor = 1 - Math.min(Math.max(this.bundleDiscountPercent, 0), 100) / 100;
        return Number((rawSum * discountFactor).toFixed(2));
    }
    getAvailableStock() {
        if (this.children.length === 0)
            return 0;
        return Math.min(...this.children.map((entry) => Math.floor(entry.item.getAvailableStock() / entry.quantity)));
    }
    getTotalWeightKg() {
        const total = this.children.reduce((sum, entry) => sum + entry.item.getTotalWeightKg() * entry.quantity, 0);
        return Number(total.toFixed(3));
    }
    flattenComponents() {
        const aggregated = new Map();
        for (const entry of this.children) {
            for (const comp of entry.item.flattenComponents()) {
                const existing = aggregated.get(comp.sku);
                if (existing) {
                    existing.quantity += comp.quantity * entry.quantity;
                }
                else {
                    aggregated.set(comp.sku, {
                        sku: comp.sku,
                        name: comp.name,
                        quantity: comp.quantity * entry.quantity,
                    });
                }
            }
        }
        return Array.from(aggregated.values());
    }
}
exports.ProductBundleComposite = ProductBundleComposite;
//# sourceMappingURL=sellable-item.composite.js.map