import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CatalogService } from '../../application/services/catalog.service';
import {
  BrandResponseDto,
  CategoryResponseDto,
  ProductDetailResponseDto,
  ProductQueryDto,
  ProductSummaryResponseDto,
} from '../dto/catalog.dto';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@ApiTags('Catalog')
@Public()
@Controller()
export class ProductsController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Listar todas las categorías activas' })
  @ApiOkResponse({ type: [CategoryResponseDto] })
  async listCategories(): Promise<CategoryResponseDto[]> {
    return this.catalogService.listCategories();
  }

  @Get('subcategories')
  @ApiOperation({ summary: 'Listar subcategorías activas (opcionalmente filtradas por categoría)' })
  async listAllSubcategories(@Query('category') categorySlug?: string) {
    return this.catalogService.listSubcategories(categorySlug);
  }

  @Get('categories/:slug/subcategories')
  @ApiOperation({ summary: 'Listar subcategorías de una categoría por su slug' })
  async listSubcategories(@Param('slug') slug: string) {
    return this.catalogService.listSubcategories(slug);
  }

  @Get('brands')
  @ApiOperation({ summary: 'Listar marcas activas' })
  @ApiOkResponse({ type: [BrandResponseDto] })
  async listBrands(): Promise<BrandResponseDto[]> {
    return this.catalogService.listBrands();
  }

  @Get('products')
  @ApiOperation({ summary: 'Búsqueda y listado paginado del catálogo público' })
  @ApiOkResponse({ type: PaginatedResponseDto<ProductSummaryResponseDto> })
  async searchProducts(@Query() query: ProductQueryDto) {
    return this.catalogService.searchProducts(query);
  }

  @Get('products/:idOrSku')
  @ApiOperation({ summary: 'Obtener detalle completo de un producto por ID o SKU' })
  @ApiOkResponse({ type: ProductDetailResponseDto })
  async getProductByIdOrSku(@Param('idOrSku') idOrSku: string): Promise<ProductDetailResponseDto> {
    return this.catalogService.getProductByIdOrSku(idOrSku);
  }
}
