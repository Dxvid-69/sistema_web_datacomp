"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductQueryBuilder = void 0;
const client_1 = require("@prisma/client");
class ProductQueryBuilder {
    where = {};
    subcategoryFilter = {};
    hasSubcategoryFilter = false;
    onlyActive(enabled) {
        if (enabled) {
            this.where.status = 'ACTIVO';
            this.subcategoryFilter = {
                ...this.subcategoryFilter,
                active: true,
                category: { active: true },
            };
            this.hasSubcategoryFilter = true;
        }
        return this;
    }
    withStatus(status) {
        if (status?.trim()) {
            this.where.status = status.trim().toUpperCase();
        }
        return this;
    }
    withCategoryId(categoryId) {
        if (categoryId !== undefined) {
            this.subcategoryFilter = {
                ...this.subcategoryFilter,
                categoryId,
            };
            this.hasSubcategoryFilter = true;
        }
        return this;
    }
    withSubcategoryId(subcategoryId) {
        if (subcategoryId !== undefined) {
            this.where.subcategoryId = subcategoryId;
        }
        return this;
    }
    withBrands(rawBrandFilter) {
        if (!rawBrandFilter?.trim())
            return this;
        const brands = rawBrandFilter
            .split(',')
            .map((b) => b.trim())
            .filter(Boolean);
        if (brands.length === 1) {
            this.where.brand = { name: { equals: brands[0], mode: 'insensitive' } };
        }
        else if (brands.length > 1) {
            this.where.brand = {
                OR: brands.map((b) => ({ name: { equals: b, mode: 'insensitive' } })),
            };
        }
        return this;
    }
    onlyInStock(enabled) {
        if (enabled === true || enabled === 'true') {
            this.where.inventory = { stock: { gt: 0 } };
        }
        return this;
    }
    onlyOnSale(enabled) {
        if (enabled === true || enabled === 'true') {
            this.where.discount = { gt: new client_1.Prisma.Decimal(0) };
        }
        return this;
    }
    withPriceRange(minPrice, maxPrice) {
        if (minPrice !== undefined || maxPrice !== undefined) {
            this.where.salePrice = {};
            if (minPrice !== undefined)
                this.where.salePrice.gte = new client_1.Prisma.Decimal(minPrice);
            if (maxPrice !== undefined)
                this.where.salePrice.lte = new client_1.Prisma.Decimal(maxPrice);
        }
        return this;
    }
    withSearch(rawTerm) {
        const term = rawTerm?.trim();
        if (!term)
            return this;
        this.where.OR = [
            { name: { contains: term, mode: 'insensitive' } },
            { description: { contains: term, mode: 'insensitive' } },
            { sku: { contains: term, mode: 'insensitive' } },
            { brand: { name: { contains: term, mode: 'insensitive' } } },
            { subcategory: { name: { contains: term, mode: 'insensitive' } } },
            { subcategory: { category: { name: { contains: term, mode: 'insensitive' } } } },
        ];
        return this;
    }
    build() {
        const result = { ...this.where };
        if (this.hasSubcategoryFilter) {
            result.subcategory = { ...this.subcategoryFilter };
        }
        return result;
    }
}
exports.ProductQueryBuilder = ProductQueryBuilder;
//# sourceMappingURL=product-query.builder.js.map