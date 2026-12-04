"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductPrototype = void 0;
class ProductPrototype {
    template;
    constructor(template) {
        this.template = template;
    }
    clone(overrides) {
        const clonedSpecs = this.template.specifications.map((spec) => ({
            key: spec.key,
            value: overrides.specOverrides && spec.key in overrides.specOverrides
                ? overrides.specOverrides[spec.key]
                : spec.value,
            order: spec.order,
        }));
        return {
            sku: overrides.sku.trim().toUpperCase(),
            name: overrides.name.trim(),
            shortDescription: this.template.shortDescription ?? null,
            description: this.template.description ?? null,
            brandId: this.template.brandId,
            categoryId: this.template.categoryId,
            salePrice: overrides.salePrice ?? this.template.salePrice,
            offerPrice: overrides.offerPrice !== undefined ? overrides.offerPrice : (this.template.offerPrice ?? null),
            weightKg: this.template.weightKg ?? null,
            warrantyMonths: this.template.warrantyMonths,
            status: overrides.status ?? 'BORRADOR',
            featured: overrides.featured ?? false,
            specifications: clonedSpecs,
        };
    }
}
exports.ProductPrototype = ProductPrototype;
//# sourceMappingURL=product.prototype.js.map