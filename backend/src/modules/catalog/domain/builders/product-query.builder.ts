import { Prisma } from '@prisma/client';

/**
 * Patrón GoF: Builder.
 * Construye paso a paso un objeto Prisma.ProductWhereInput complejo y tipado
 * para las consultas del catálogo público y administrativo.
 */
export class ProductQueryBuilder {
  private readonly where: Prisma.ProductWhereInput = {};
  private subcategoryFilter: Prisma.SubcategoryWhereInput = {};
  private hasSubcategoryFilter = false;

  onlyActive(enabled: boolean): this {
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

  withStatus(status?: string): this {
    if (status?.trim()) {
      this.where.status = status.trim().toUpperCase();
    }
    return this;
  }

  withCategoryId(categoryId?: bigint): this {
    if (categoryId !== undefined) {
      this.subcategoryFilter = {
        ...this.subcategoryFilter,
        categoryId,
      };
      this.hasSubcategoryFilter = true;
    }
    return this;
  }

  withSubcategoryId(subcategoryId?: bigint): this {
    if (subcategoryId !== undefined) {
      this.where.subcategoryId = subcategoryId;
    }
    return this;
  }

  withBrands(rawBrandFilter?: string): this {
    if (!rawBrandFilter?.trim()) return this;
    const brands = rawBrandFilter
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);

    if (brands.length === 1) {
      this.where.brand = { name: { equals: brands[0], mode: 'insensitive' } };
    } else if (brands.length > 1) {
      this.where.brand = {
        OR: brands.map((b) => ({ name: { equals: b, mode: 'insensitive' } })),
      };
    }
    return this;
  }

  onlyInStock(enabled?: string | boolean): this {
    if (enabled === true || enabled === 'true') {
      this.where.inventory = { stock: { gt: 0 } };
    }
    return this;
  }

  onlyOnSale(enabled?: string | boolean): this {
    if (enabled === true || enabled === 'true') {
      this.where.discount = { gt: new Prisma.Decimal(0) };
    }
    return this;
  }

  withPriceRange(minPrice?: number, maxPrice?: number): this {
    if (minPrice !== undefined || maxPrice !== undefined) {
      this.where.salePrice = {};
      if (minPrice !== undefined) this.where.salePrice.gte = new Prisma.Decimal(minPrice);
      if (maxPrice !== undefined) this.where.salePrice.lte = new Prisma.Decimal(maxPrice);
    }
    return this;
  }

  withSearch(rawTerm?: string): this {
    const term = rawTerm?.trim();
    if (!term) return this;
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

  build(): Prisma.ProductWhereInput {
    const result: Prisma.ProductWhereInput = { ...this.where };
    if (this.hasSubcategoryFilter) {
      result.subcategory = { ...this.subcategoryFilter };
    }
    return result;
  }
}
