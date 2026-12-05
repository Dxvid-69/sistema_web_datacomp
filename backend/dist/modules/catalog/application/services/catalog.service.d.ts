import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { BrandResponseDto, CategoryResponseDto, CreateBrandRequestDto, CreateCategoryRequestDto, CreateProductRequestDto, CreateSpecificationRequestDto, CreateSubcategoryRequestDto, ProductDetailResponseDto, ProductQueryDto, ProductSpecInputDto, ProductSummaryResponseDto, UpdateBrandRequestDto, UpdateCategoryRequestDto, UpdateProductRequestDto, UpdateSpecificationRequestDto, UpdateSubcategoryRequestDto } from '../../presentation/dto/catalog.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { CatalogCacheProxy } from '../../infrastructure/catalog-cache.proxy';
export declare class CatalogService implements OnModuleInit {
    private readonly prisma;
    private readonly cacheProxy;
    private readonly eventBus?;
    constructor(prisma: PrismaService, cacheProxy: CatalogCacheProxy, eventBus?: DomainEventBus | undefined);
    onModuleInit(): void;
    listCategories(onlyActive?: boolean): Promise<CategoryResponseDto[]>;
    createCategory(dto: CreateCategoryRequestDto): Promise<CategoryResponseDto>;
    updateCategory(id: bigint, dto: UpdateCategoryRequestDto): Promise<CategoryResponseDto>;
    private resolveCategoryId;
    private resolveSubcategoryId;
    listSubcategories(categoryFilter?: string, onlyActive?: boolean): Promise<{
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
    listBrands(onlyActive?: boolean): Promise<BrandResponseDto[]>;
    createBrand(dto: CreateBrandRequestDto): Promise<BrandResponseDto>;
    updateBrand(id: bigint, dto: UpdateBrandRequestDto): Promise<BrandResponseDto>;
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
    listProductSpecifications(productId?: bigint): Promise<{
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
    upsertProductSpecifications(productId: bigint, specs: ProductSpecInputDto[]): Promise<{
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
    private buildProductWhere;
    private runProductSearch;
    searchProducts(query: ProductQueryDto): Promise<PaginatedResponseDto<ProductSummaryResponseDto>>;
    searchAdminProducts(query: ProductQueryDto): Promise<PaginatedResponseDto<ProductSummaryResponseDto>>;
    getProductByIdOrSku(idOrSku: string): Promise<ProductDetailResponseDto>;
    getProductById(id: bigint): Promise<ProductDetailResponseDto>;
    createProduct(dto: CreateProductRequestDto): Promise<ProductDetailResponseDto>;
    updateProduct(id: bigint, dto: UpdateProductRequestDto): Promise<ProductDetailResponseDto>;
    deactivateProduct(id: bigint): Promise<{
        message: string;
    }>;
    private toCategoryResponse;
    private getReviewStatsMap;
    private toSummaryResponse;
    private toDetailResponse;
}
