import { CatalogService } from '../../application/services/catalog.service';
import { CreateBrandRequestDto, CreateCategoryRequestDto, CreateProductRequestDto, CreateSpecificationRequestDto, CreateSubcategoryRequestDto, ProductDetailResponseDto, ProductQueryDto, ProductSpecInputDto, UpdateBrandRequestDto, UpdateCategoryRequestDto, UpdateProductRequestDto, UpdateSpecificationRequestDto, UpdateSubcategoryRequestDto } from '../dto/catalog.dto';
export declare class AdminProductsController {
    private readonly catalogService;
    constructor(catalogService: CatalogService);
    listAdminCategories(): Promise<import("../dto/catalog.dto").CategoryResponseDto[]>;
    createCategory(dto: CreateCategoryRequestDto): Promise<import("../dto/catalog.dto").CategoryResponseDto>;
    updateCategory(id: bigint, dto: UpdateCategoryRequestDto): Promise<import("../dto/catalog.dto").CategoryResponseDto>;
    listAdminSubcategories(category?: string): Promise<{
        id: string;
        categoryId: string;
        categoryName: string;
        name: string;
        description: string | null;
        active: boolean;
        createdAt: string;
    }[]>;
    createSubcategory(dto: CreateSubcategoryRequestDto): Promise<{
        id: string;
        categoryId: string;
        categoryName: string;
        name: string;
        description: string | null;
        active: boolean;
    }>;
    updateSubcategory(id: bigint, dto: UpdateSubcategoryRequestDto): Promise<{
        id: string;
        categoryId: string;
        categoryName: string;
        name: string;
        description: string | null;
        active: boolean;
    }>;
    listAdminBrands(): Promise<import("../dto/catalog.dto").BrandResponseDto[]>;
    createBrand(dto: CreateBrandRequestDto): Promise<import("../dto/catalog.dto").BrandResponseDto>;
    updateBrand(id: bigint, dto: UpdateBrandRequestDto): Promise<import("../dto/catalog.dto").BrandResponseDto>;
    listSpecifications(): Promise<{
        id: string;
        name: string;
        group: string | null;
        unit: string | null;
        description: string | null;
        active: boolean;
        productCount: number;
        createdAt: string;
    }[]>;
    createSpecification(dto: CreateSpecificationRequestDto): Promise<{
        id: string;
        name: string;
        group: string | null;
        unit: string | null;
        description: string | null;
        active: boolean;
    }>;
    updateSpecification(id: bigint, dto: UpdateSpecificationRequestDto): Promise<{
        id: string;
        name: string;
        group: string | null;
        unit: string | null;
        description: string | null;
        active: boolean;
    }>;
    listProductSpecifications(productId?: string): Promise<{
        productId: string;
        productSku: string;
        productName: string;
        specificationId: string;
        specificationName: string;
        specificationGroup: string | null;
        specificationUnit: string | null;
        group: string | null;
        unit: string | null;
        value: string;
        position: number;
    }[]>;
    upsertProductSpecifications(id: bigint, body: {
        specifications: ProductSpecInputDto[];
    }): Promise<{
        productId: string;
        productSku: string;
        productName: string;
        specificationId: string;
        specificationName: string;
        specificationGroup: string | null;
        specificationUnit: string | null;
        group: string | null;
        unit: string | null;
        value: string;
        position: number;
    }[]>;
    createProduct(dto: CreateProductRequestDto): Promise<ProductDetailResponseDto>;
    listAdminProducts(query: ProductQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<import("../dto/catalog.dto").ProductSummaryResponseDto>>;
    getProductById(id: bigint): Promise<ProductDetailResponseDto>;
    updateProduct(id: bigint, dto: UpdateProductRequestDto): Promise<ProductDetailResponseDto>;
    deactivateProduct(id: bigint): Promise<{
        message: string;
    }>;
}
