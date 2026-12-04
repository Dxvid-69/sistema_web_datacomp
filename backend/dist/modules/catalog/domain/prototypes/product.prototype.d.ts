export interface ProductSpecTemplate {
    key: string;
    value: string;
    order?: number;
}
export interface ProductTemplateData {
    sku: string;
    name: string;
    shortDescription?: string | null;
    description?: string | null;
    brandId: bigint;
    categoryId: bigint;
    salePrice: number;
    offerPrice?: number | null;
    weightKg?: number | null;
    warrantyMonths: number;
    status: string;
    featured: boolean;
    specifications: ProductSpecTemplate[];
}
export interface ProductCloneOverrides {
    sku: string;
    name: string;
    salePrice?: number;
    offerPrice?: number | null;
    status?: string;
    featured?: boolean;
    specOverrides?: Record<string, string>;
}
export declare class ProductPrototype {
    private readonly template;
    constructor(template: ProductTemplateData);
    clone(overrides: ProductCloneOverrides): ProductTemplateData;
}
