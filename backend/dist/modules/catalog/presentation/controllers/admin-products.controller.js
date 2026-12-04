"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminProductsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const catalog_service_1 = require("../../application/services/catalog.service");
const catalog_dto_1 = require("../dto/catalog.dto");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
let AdminProductsController = class AdminProductsController {
    catalogService;
    constructor(catalogService) {
        this.catalogService = catalogService;
    }
    async listAdminCategories() {
        return this.catalogService.listCategories(false);
    }
    async createCategory(dto) {
        return this.catalogService.createCategory(dto);
    }
    async updateCategory(id, dto) {
        return this.catalogService.updateCategory(id, dto);
    }
    async listAdminSubcategories(category) {
        return this.catalogService.listSubcategories(category, false);
    }
    async createSubcategory(dto) {
        return this.catalogService.createSubcategory(dto);
    }
    async updateSubcategory(id, dto) {
        return this.catalogService.updateSubcategory(id, dto);
    }
    async listAdminBrands() {
        return this.catalogService.listBrands(false);
    }
    async createBrand(dto) {
        return this.catalogService.createBrand(dto);
    }
    async updateBrand(id, dto) {
        return this.catalogService.updateBrand(id, dto);
    }
    async listSpecifications() {
        return this.catalogService.listSpecifications();
    }
    async createSpecification(dto) {
        return this.catalogService.createSpecification(dto);
    }
    async updateSpecification(id, dto) {
        return this.catalogService.updateSpecification(id, dto);
    }
    async listProductSpecifications(productId) {
        return this.catalogService.listProductSpecifications(productId ? BigInt(productId) : undefined);
    }
    async upsertProductSpecifications(id, body) {
        return this.catalogService.upsertProductSpecifications(id, body.specifications || []);
    }
    async createProduct(dto) {
        return this.catalogService.createProduct(dto);
    }
    async listAdminProducts(query) {
        return this.catalogService.searchAdminProducts(query);
    }
    async getProductById(id) {
        return this.catalogService.getProductById(id);
    }
    async updateProduct(id, dto) {
        return this.catalogService.updateProduct(id, dto);
    }
    async deactivateProduct(id) {
        return this.catalogService.deactivateProduct(id);
    }
};
exports.AdminProductsController = AdminProductsController;
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todas las categorías (activas e inactivas)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "listAdminCategories", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear nueva categoría' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.CreateCategoryRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "createCategory", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('categories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar categoría' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, catalog_dto_1.UpdateCategoryRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "updateCategory", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('subcategories'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todas las subcategorías (activas e inactivas)' }),
    __param(0, (0, common_1.Query)('category')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "listAdminSubcategories", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('subcategories'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear nueva subcategoría' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.CreateSubcategoryRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "createSubcategory", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('subcategories/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar subcategoría' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, catalog_dto_1.UpdateSubcategoryRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "updateSubcategory", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('brands'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todas las marcas (activas e inactivas)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "listAdminBrands", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('brands'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear nueva marca' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.CreateBrandRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "createBrand", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('brands/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar marca' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, catalog_dto_1.UpdateBrandRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "updateBrand", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('specifications'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar catálogo maestro de especificaciones' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "listSpecifications", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Post)('specifications'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear especificación técnica' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.CreateSpecificationRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "createSpecification", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Patch)('specifications/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar especificación técnica' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, catalog_dto_1.UpdateSpecificationRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "updateSpecification", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('product-specifications'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar valores de especificaciones asignadas a productos' }),
    __param(0, (0, common_1.Query)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "listProductSpecifications", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Post)('products/:id/specifications'),
    (0, swagger_1.ApiOperation)({ summary: 'Asignar o actualizar especificaciones de un producto' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, Object]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "upsertProductSpecifications", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Post)('products'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear nuevo producto en el catálogo' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.CreateProductRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "createProduct", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('products'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos los productos (activos e inactivos) para gestión administrativa' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.ProductQueryDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "listAdminProducts", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('products/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener detalle de producto por ID' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "getProductById", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Patch)('products/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar producto' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, catalog_dto_1.UpdateProductRequestDto]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "updateProduct", null);
__decorate([
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('products/:id/deactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Desactivar producto (baja lógica)' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], AdminProductsController.prototype, "deactivateProduct", null);
exports.AdminProductsController = AdminProductsController = __decorate([
    (0, swagger_1.ApiTags)('Admin Catalog'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, common_1.Controller)('admin'),
    __metadata("design:paramtypes", [catalog_service_1.CatalogService])
], AdminProductsController);
//# sourceMappingURL=admin-products.controller.js.map