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
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const catalog_service_1 = require("../../application/services/catalog.service");
const catalog_dto_1 = require("../dto/catalog.dto");
const public_decorator_1 = require("../../../../shared/presentation/decorators/public.decorator");
const paginated_response_dto_1 = require("../../../../shared/presentation/dto/paginated.response.dto");
let ProductsController = class ProductsController {
    catalogService;
    constructor(catalogService) {
        this.catalogService = catalogService;
    }
    async listCategories() {
        return this.catalogService.listCategories();
    }
    async listAllSubcategories(categorySlug) {
        return this.catalogService.listSubcategories(categorySlug);
    }
    async listSubcategories(slug) {
        return this.catalogService.listSubcategories(slug);
    }
    async listBrands() {
        return this.catalogService.listBrands();
    }
    async searchProducts(query) {
        return this.catalogService.searchProducts(query);
    }
    async getProductByIdOrSku(idOrSku) {
        return this.catalogService.getProductByIdOrSku(idOrSku);
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, common_1.Get)('categories'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todas las categorías activas' }),
    (0, swagger_1.ApiOkResponse)({ type: [catalog_dto_1.CategoryResponseDto] }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "listCategories", null);
__decorate([
    (0, common_1.Get)('subcategories'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar subcategorías activas (opcionalmente filtradas por categoría)' }),
    __param(0, (0, common_1.Query)('category')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "listAllSubcategories", null);
__decorate([
    (0, common_1.Get)('categories/:slug/subcategories'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar subcategorías de una categoría por su slug' }),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "listSubcategories", null);
__decorate([
    (0, common_1.Get)('brands'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar marcas activas' }),
    (0, swagger_1.ApiOkResponse)({ type: [catalog_dto_1.BrandResponseDto] }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "listBrands", null);
__decorate([
    (0, common_1.Get)('products'),
    (0, swagger_1.ApiOperation)({ summary: 'Búsqueda y listado paginado del catálogo público' }),
    (0, swagger_1.ApiOkResponse)({ type: (paginated_response_dto_1.PaginatedResponseDto) }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [catalog_dto_1.ProductQueryDto]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "searchProducts", null);
__decorate([
    (0, common_1.Get)('products/:idOrSku'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener detalle completo de un producto por ID o SKU' }),
    (0, swagger_1.ApiOkResponse)({ type: catalog_dto_1.ProductDetailResponseDto }),
    __param(0, (0, common_1.Param)('idOrSku')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "getProductByIdOrSku", null);
exports.ProductsController = ProductsController = __decorate([
    (0, swagger_1.ApiTags)('Catalog'),
    (0, public_decorator_1.Public)(),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [catalog_service_1.CatalogService])
], ProductsController);
//# sourceMappingURL=products.controller.js.map