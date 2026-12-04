import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class CreateCategoryRequestDto {
    name: string;
    description?: string;
    imagen_url?: string;
}
export declare class UpdateCategoryRequestDto {
    name?: string;
    description?: string;
    imagen_url?: string;
    active?: boolean;
}
export declare class CreateSubcategoryRequestDto {
    categoryId: string;
    name: string;
    description?: string;
}
export declare class UpdateSubcategoryRequestDto {
    categoryId?: string;
    name?: string;
    description?: string;
    active?: boolean;
}
export declare class CategoryResponseDto {
    id: string;
    name: string;
    description: string | null;
    imagen_url: string | null;
    active: boolean;
}
export declare class CreateBrandRequestDto {
    name: string;
}
export declare class UpdateBrandRequestDto {
    name?: string;
    active?: boolean;
}
export declare class BrandResponseDto {
    id: string;
    name: string;
    active: boolean;
}
export declare class CreateSpecificationRequestDto {
    name: string;
    group?: string;
    unit?: string;
    description?: string;
}
export declare class UpdateSpecificationRequestDto {
    name?: string;
    group?: string;
    unit?: string;
    description?: string;
    active?: boolean;
}
export declare class ProductSpecInputDto {
    specificationId: string;
    value: string;
    position?: number;
}
export declare class ProductImageInputDto {
    url: string;
    altText?: string;
    position?: number;
}
export declare class CreateProductRequestDto {
    subcategoryId: string;
    brandId?: string;
    sku: string;
    name: string;
    imagen_url: string;
    description?: string;
    purchasePrice: number;
    salePrice: number;
    discount?: number;
    weightKg?: number;
    warrantyMonths?: number;
    specifications?: ProductSpecInputDto[];
    images?: ProductImageInputDto[];
}
export declare class UpdateProductRequestDto {
    subcategoryId?: string;
    brandId?: string;
    name?: string;
    imagen_url?: string;
    description?: string;
    purchasePrice?: number;
    salePrice?: number;
    discount?: number;
    weightKg?: number;
    warrantyMonths?: number;
    status?: string;
}
export declare class ProductQueryDto extends PaginationQueryDto {
    category?: string;
    subcategory?: string;
    brand?: string;
    inStock?: string;
    onSale?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: string;
    status?: string;
}
export declare class ProductSummaryResponseDto {
    id: string;
    sku: string;
    name: string;
    imagen_url: string | null;
    purchasePrice?: string;
    salePrice: string;
    discount: string;
    finalPrice: string;
    brand: string | null;
    brandId?: string | null;
    category: string;
    categoryId: string;
    subcategory: string;
    subcategoryId: string;
    mainImageUrl: string | null;
    availableStock: number;
    minimumStock: number;
    status: string;
    description?: string | null;
    weightKg?: string | null;
    warrantyMonths?: number | null;
    createdAt?: string;
    rating?: number;
    reviewCount?: number;
    specifications?: {
        specificationId: string;
        name: string;
        value: string;
        group: string | null;
        unit: string | null;
    }[];
}
export declare class ProductDetailResponseDto extends ProductSummaryResponseDto {
    images: {
        id: string;
        url: string;
        altText: string | null;
        position: number;
    }[];
    specifications: {
        specificationId: string;
        name: string;
        value: string;
        group: string | null;
        unit: string | null;
    }[];
}
