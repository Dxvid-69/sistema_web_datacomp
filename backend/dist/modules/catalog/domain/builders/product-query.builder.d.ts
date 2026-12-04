import { Prisma } from '@prisma/client';
export declare class ProductQueryBuilder {
    private readonly where;
    private subcategoryFilter;
    private hasSubcategoryFilter;
    onlyActive(enabled: boolean): this;
    withStatus(status?: string): this;
    withCategoryId(categoryId?: bigint): this;
    withSubcategoryId(subcategoryId?: bigint): this;
    withBrands(rawBrandFilter?: string): this;
    onlyInStock(enabled?: string | boolean): this;
    onlyOnSale(enabled?: string | boolean): this;
    withPriceRange(minPrice?: number, maxPrice?: number): this;
    withSearch(rawTerm?: string): this;
    build(): Prisma.ProductWhereInput;
}
