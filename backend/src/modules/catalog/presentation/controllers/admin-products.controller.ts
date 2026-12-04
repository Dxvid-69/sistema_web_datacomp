import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CatalogService } from '../../application/services/catalog.service';
import {
  CreateBrandRequestDto,
  CreateCategoryRequestDto,
  CreateProductRequestDto,
  CreateSpecificationRequestDto,
  CreateSubcategoryRequestDto,
  ProductDetailResponseDto,
  ProductQueryDto,
  ProductSpecInputDto,
  UpdateBrandRequestDto,
  UpdateCategoryRequestDto,
  UpdateProductRequestDto,
  UpdateSpecificationRequestDto,
  UpdateSubcategoryRequestDto,
} from '../dto/catalog.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Admin Catalog')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdminProductsController {
  constructor(private readonly catalogService: CatalogService) {}

  // Categories
  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('categories')
  @ApiOperation({ summary: 'Listar todas las categorías (activas e inactivas)' })
  async listAdminCategories() {
    return this.catalogService.listCategories(false);
  }

  @Roles(AdminRole.ADMIN)
  @Post('categories')
  @ApiOperation({ summary: 'Crear nueva categoría' })
  async createCategory(@Body() dto: CreateCategoryRequestDto) {
    return this.catalogService.createCategory(dto);
  }

  @Roles(AdminRole.ADMIN)
  @Patch('categories/:id')
  @ApiOperation({ summary: 'Actualizar categoría' })
  async updateCategory(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateCategoryRequestDto,
  ) {
    return this.catalogService.updateCategory(id, dto);
  }

  // Subcategories
  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('subcategories')
  @ApiOperation({ summary: 'Listar todas las subcategorías (activas e inactivas)' })
  async listAdminSubcategories(@Query('category') category?: string) {
    return this.catalogService.listSubcategories(category, false);
  }

  @Roles(AdminRole.ADMIN)
  @Post('subcategories')
  @ApiOperation({ summary: 'Crear nueva subcategoría' })
  async createSubcategory(@Body() dto: CreateSubcategoryRequestDto) {
    return this.catalogService.createSubcategory(dto);
  }

  @Roles(AdminRole.ADMIN)
  @Patch('subcategories/:id')
  @ApiOperation({ summary: 'Actualizar subcategoría' })
  async updateSubcategory(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateSubcategoryRequestDto,
  ) {
    return this.catalogService.updateSubcategory(id, dto);
  }

  // Brands
  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('brands')
  @ApiOperation({ summary: 'Listar todas las marcas (activas e inactivas)' })
  async listAdminBrands() {
    return this.catalogService.listBrands(false);
  }

  @Roles(AdminRole.ADMIN)
  @Post('brands')
  @ApiOperation({ summary: 'Crear nueva marca' })
  async createBrand(@Body() dto: CreateBrandRequestDto) {
    return this.catalogService.createBrand(dto);
  }

  @Roles(AdminRole.ADMIN)
  @Patch('brands/:id')
  @ApiOperation({ summary: 'Actualizar marca' })
  async updateBrand(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateBrandRequestDto,
  ) {
    return this.catalogService.updateBrand(id, dto);
  }

  // Specifications
  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('specifications')
  @ApiOperation({ summary: 'Listar catálogo maestro de especificaciones' })
  async listSpecifications() {
    return this.catalogService.listSpecifications();
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
  @Post('specifications')
  @ApiOperation({ summary: 'Crear especificación técnica' })
  async createSpecification(@Body() dto: CreateSpecificationRequestDto) {
    return this.catalogService.createSpecification(dto);
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
  @Patch('specifications/:id')
  @ApiOperation({ summary: 'Actualizar especificación técnica' })
  async updateSpecification(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateSpecificationRequestDto,
  ) {
    return this.catalogService.updateSpecification(id, dto);
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('product-specifications')
  @ApiOperation({ summary: 'Listar valores de especificaciones asignadas a productos' })
  async listProductSpecifications(@Query('productId') productId?: string) {
    return this.catalogService.listProductSpecifications(productId ? BigInt(productId) : undefined);
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
  @Post('products/:id/specifications')
  @ApiOperation({ summary: 'Asignar o actualizar especificaciones de un producto' })
  async upsertProductSpecifications(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() body: { specifications: ProductSpecInputDto[] },
  ) {
    return this.catalogService.upsertProductSpecifications(id, body.specifications || []);
  }

  // Products
  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
  @Post('products')
  @ApiOperation({ summary: 'Crear nuevo producto en el catálogo' })
  async createProduct(@Body() dto: CreateProductRequestDto): Promise<ProductDetailResponseDto> {
    return this.catalogService.createProduct(dto);
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('products')
  @ApiOperation({ summary: 'Listar todos los productos (activos e inactivos) para gestión administrativa' })
  async listAdminProducts(@Query() query: ProductQueryDto) {
    return this.catalogService.searchAdminProducts(query);
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN, AdminRole.VENTAS)
  @Get('products/:id')
  @ApiOperation({ summary: 'Obtener detalle de producto por ID' })
  async getProductById(@Param('id', ParseBigIntPipe) id: bigint): Promise<ProductDetailResponseDto> {
    return this.catalogService.getProductById(id);
  }

  @Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
  @Patch('products/:id')
  @ApiOperation({ summary: 'Actualizar producto' })
  async updateProduct(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateProductRequestDto,
  ): Promise<ProductDetailResponseDto> {
    return this.catalogService.updateProduct(id, dto);
  }

  @Roles(AdminRole.ADMIN)
  @Post('products/:id/deactivate')
  @ApiOperation({ summary: 'Desactivar producto (baja lógica)' })
  async deactivateProduct(@Param('id', ParseBigIntPipe) id: bigint) {
    return this.catalogService.deactivateProduct(id);
  }
}
