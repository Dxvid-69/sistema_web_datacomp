import { CatalogService } from '../../application/services/catalog.service';
import { BrandResponseDto, CategoryResponseDto, ProductDetailResponseDto, ProductQueryDto, ProductSummaryResponseDto } from '../dto/catalog.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class ProductsController {
    private readonly catalogService;
    constructor(catalogService: CatalogService);
    listCategories(): Promise<CategoryResponseDto[]>;
    listAllSubcategories(categorySlug?: string): Promise<{
        id: string;
        categoryId: string;
        categoryName: string;
        name: string;
        description: string | null;
        active: boolean;
        createdAt: string;
    }[]>;
    listSubcategories(slug: string): Promise<{
        id: string;
        categoryId: string;
        categoryName: string;
        name: string;
        description: string | null;
        active: boolean;
        createdAt: string;
    }[]>;
    listBrands(): Promise<BrandResponseDto[]>;
    searchProducts(query: ProductQueryDto): Promise<PaginatedResponseDto<ProductSummaryResponseDto>>;
    getProductByIdOrSku(idOrSku: string): Promise<ProductDetailResponseDto>;
}
