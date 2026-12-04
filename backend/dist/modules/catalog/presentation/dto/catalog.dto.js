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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductDetailResponseDto = exports.ProductSummaryResponseDto = exports.ProductQueryDto = exports.UpdateProductRequestDto = exports.CreateProductRequestDto = exports.ProductImageInputDto = exports.ProductSpecInputDto = exports.UpdateSpecificationRequestDto = exports.CreateSpecificationRequestDto = exports.BrandResponseDto = exports.UpdateBrandRequestDto = exports.CreateBrandRequestDto = exports.CategoryResponseDto = exports.UpdateSubcategoryRequestDto = exports.CreateSubcategoryRequestDto = exports.UpdateCategoryRequestDto = exports.CreateCategoryRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const pagination_query_dto_1 = require("../../../../shared/presentation/dto/pagination.query.dto");
class CreateCategoryRequestDto {
    name;
    description;
    imagen_url;
}
exports.CreateCategoryRequestDto = CreateCategoryRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptops' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCategoryRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Laptops gamers y de oficina' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCategoryRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCategoryRequestDto.prototype, "imagen_url", void 0);
class UpdateCategoryRequestDto {
    name;
    description;
    imagen_url;
    active;
}
exports.UpdateCategoryRequestDto = UpdateCategoryRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Laptops' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCategoryRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Laptops gamers y de oficina' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCategoryRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCategoryRequestDto.prototype, "imagen_url", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateCategoryRequestDto.prototype, "active", void 0);
class CreateSubcategoryRequestDto {
    categoryId;
    name;
    description;
}
exports.CreateSubcategoryRequestDto = CreateSubcategoryRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSubcategoryRequestDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptops Gamer' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSubcategoryRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Portátiles con GPU dedicada' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSubcategoryRequestDto.prototype, "description", void 0);
class UpdateSubcategoryRequestDto {
    categoryId;
    name;
    description;
    active;
}
exports.UpdateSubcategoryRequestDto = UpdateSubcategoryRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSubcategoryRequestDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Laptops Gamer' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSubcategoryRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Portátiles con GPU dedicada' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSubcategoryRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateSubcategoryRequestDto.prototype, "active", void 0);
class CategoryResponseDto {
    id;
    name;
    description;
    imagen_url;
    active;
}
exports.CategoryResponseDto = CategoryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], CategoryResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptops' }),
    __metadata("design:type", String)
], CategoryResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptops gamers y de oficina', nullable: true }),
    __metadata("design:type", Object)
], CategoryResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80', nullable: true }),
    __metadata("design:type", Object)
], CategoryResponseDto.prototype, "imagen_url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], CategoryResponseDto.prototype, "active", void 0);
class CreateBrandRequestDto {
    name;
}
exports.CreateBrandRequestDto = CreateBrandRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ASUS' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateBrandRequestDto.prototype, "name", void 0);
class UpdateBrandRequestDto {
    name;
    active;
}
exports.UpdateBrandRequestDto = UpdateBrandRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ASUS' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateBrandRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateBrandRequestDto.prototype, "active", void 0);
class BrandResponseDto {
    id;
    name;
    active;
}
exports.BrandResponseDto = BrandResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], BrandResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ASUS' }),
    __metadata("design:type", String)
], BrandResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], BrandResponseDto.prototype, "active", void 0);
class CreateSpecificationRequestDto {
    name;
    group;
    unit;
    description;
}
exports.CreateSpecificationRequestDto = CreateSpecificationRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Procesador' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateSpecificationRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Rendimiento' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSpecificationRequestDto.prototype, "group", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'GHz' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSpecificationRequestDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Modelo del procesador principal' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSpecificationRequestDto.prototype, "description", void 0);
class UpdateSpecificationRequestDto {
    name;
    group;
    unit;
    description;
    active;
}
exports.UpdateSpecificationRequestDto = UpdateSpecificationRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Procesador' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecificationRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Rendimiento' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecificationRequestDto.prototype, "group", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'GHz' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecificationRequestDto.prototype, "unit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Descripción' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSpecificationRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateSpecificationRequestDto.prototype, "active", void 0);
class ProductSpecInputDto {
    specificationId;
    value;
    position;
}
exports.ProductSpecInputDto = ProductSpecInputDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProductSpecInputDto.prototype, "specificationId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Intel Core i7-13650HX' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProductSpecInputDto.prototype, "value", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ProductSpecInputDto.prototype, "position", void 0);
class ProductImageInputDto {
    url;
    altText;
    position;
}
exports.ProductImageInputDto = ProductImageInputDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://datacomp.pe/images/laptop-asus-1.jpg' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ProductImageInputDto.prototype, "url", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Vista frontal laptop ASUS ROG' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductImageInputDto.prototype, "altText", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], ProductImageInputDto.prototype, "position", void 0);
class CreateProductRequestDto {
    subcategoryId;
    brandId;
    sku;
    name;
    imagen_url;
    description;
    purchasePrice;
    salePrice;
    discount;
    weightKg;
    warrantyMonths;
    specifications;
    images;
}
exports.CreateProductRequestDto = CreateProductRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductRequestDto.prototype, "subcategoryId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductRequestDto.prototype, "brandId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'LAP-ASUS-001' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductRequestDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptop ASUS ROG Strix G16' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateProductRequestDto.prototype, "imagen_url", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Potente laptop gamer...' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateProductRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 4200.0, description: 'Costo de compra neto (uso administrativo)' }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductRequestDto.prototype, "purchasePrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5299.0, description: 'Precio de venta (incluye IGV)' }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductRequestDto.prototype, "salePrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 5.0, description: 'Descuento porcentual 0-100' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateProductRequestDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 2.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductRequestDto.prototype, "weightKg", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 12 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateProductRequestDto.prototype, "warrantyMonths", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [ProductSpecInputDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ProductSpecInputDto),
    __metadata("design:type", Array)
], CreateProductRequestDto.prototype, "specifications", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [ProductImageInputDto] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ProductImageInputDto),
    __metadata("design:type", Array)
], CreateProductRequestDto.prototype, "images", void 0);
class UpdateProductRequestDto {
    subcategoryId;
    brandId;
    name;
    imagen_url;
    description;
    purchasePrice;
    salePrice;
    discount;
    weightKg;
    warrantyMonths;
    status;
}
exports.UpdateProductRequestDto = UpdateProductRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductRequestDto.prototype, "subcategoryId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductRequestDto.prototype, "brandId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Laptop ASUS ROG Strix G16 v2' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductRequestDto.prototype, "imagen_url", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Descripción actualizada' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 4100.0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProductRequestDto.prototype, "purchasePrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 5199.0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProductRequestDto.prototype, "salePrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 10.0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], UpdateProductRequestDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 2.5 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProductRequestDto.prototype, "weightKg", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 24 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], UpdateProductRequestDto.prototype, "warrantyMonths", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ACTIVO', enum: ['ACTIVO', 'INACTIVO'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateProductRequestDto.prototype, "status", void 0);
class ProductQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    category;
    subcategory;
    brand;
    inStock;
    onSale;
    minPrice;
    maxPrice;
    search;
    sort;
    status;
}
exports.ProductQueryDto = ProductQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filtrar por slug de categoría' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filtrar por slug de subcategoría' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "subcategory", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filtrar por nombre de marca (una o varias separadas por coma)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "brand", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Solo productos con stock disponible (true/false)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "inStock", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Solo productos con descuento activo (true/false)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "onSale", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Precio mínimo de venta' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ProductQueryDto.prototype, "minPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Precio máximo de venta' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ProductQueryDto.prototype, "maxPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Término de búsqueda por nombre o descripción' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Ordenar por campo: price_asc, price_desc, newest, name_asc' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "sort", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filtrar por estado (solo uso administrativo: ACTIVO o INACTIVO)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ProductQueryDto.prototype, "status", void 0);
class ProductSummaryResponseDto {
    id;
    sku;
    name;
    imagen_url;
    purchasePrice;
    salePrice;
    discount;
    finalPrice;
    brand;
    brandId;
    category;
    categoryId;
    subcategory;
    subcategoryId;
    mainImageUrl;
    availableStock;
    minimumStock;
    status;
    description;
    weightKg;
    warrantyMonths;
    createdAt;
    rating;
    reviewCount;
    specifications;
}
exports.ProductSummaryResponseDto = ProductSummaryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'LAP-ASUS-001' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptop ASUS ROG Strix G16' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80', nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "imagen_url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '4200.00' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "purchasePrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '5299.00' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "salePrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '5.00' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '5034.05', description: 'Precio final tras descuento directo' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "finalPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ASUS', nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "brand", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1', nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "brandId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptops' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "categoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptops Gamer' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "subcategory", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "subcategoryId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80', nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "mainImageUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15, description: 'Stock disponible en inventario' }),
    __metadata("design:type", Number)
], ProductSummaryResponseDto.prototype, "availableStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, description: 'Stock mínimo configurado en inventario' }),
    __metadata("design:type", Number)
], ProductSummaryResponseDto.prototype, "minimumStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ACTIVO' }),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Potente laptop gamer...', nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2.500', nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "weightKg", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 12, nullable: true }),
    __metadata("design:type", Object)
], ProductSummaryResponseDto.prototype, "warrantyMonths", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ProductSummaryResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 4.5, description: 'Promedio real de calificaciones publicadas (0 a 5)' }),
    __metadata("design:type", Number)
], ProductSummaryResponseDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 4, description: 'Cantidad real de opiniones publicadas' }),
    __metadata("design:type", Number)
], ProductSummaryResponseDto.prototype, "reviewCount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: [{ specificationId: '1', name: 'Procesador', value: 'Intel Core i7', group: 'Rendimiento', unit: null }] }),
    __metadata("design:type", Array)
], ProductSummaryResponseDto.prototype, "specifications", void 0);
class ProductDetailResponseDto extends ProductSummaryResponseDto {
    images;
}
exports.ProductDetailResponseDto = ProductDetailResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: [{ id: '1', url: '...', position: 0 }] }),
    __metadata("design:type", Array)
], ProductDetailResponseDto.prototype, "images", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: [{ name: 'Procesador', value: 'Intel Core i7' }] }),
    __metadata("design:type", Array)
], ProductDetailResponseDto.prototype, "specifications", void 0);
//# sourceMappingURL=catalog.dto.js.map