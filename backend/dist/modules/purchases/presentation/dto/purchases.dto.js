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
exports.PurchaseResponseDto = exports.PurchaseDetailResponseDto = exports.CreatePurchaseRequestDto = exports.PurchaseItemInputDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
class PurchaseItemInputDto {
    productId;
    quantity;
    unitCost;
}
exports.PurchaseItemInputDto = PurchaseItemInputDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PurchaseItemInputDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 10 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsPositive)(),
    __metadata("design:type", Number)
], PurchaseItemInputDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 4200.0, description: 'Costo unitario de compra neto' }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PurchaseItemInputDto.prototype, "unitCost", void 0);
class CreatePurchaseRequestDto {
    supplierId;
    number;
    items;
    note;
    documentUrl;
}
exports.CreatePurchaseRequestDto = CreatePurchaseRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreatePurchaseRequestDto.prototype, "supplierId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'COM-2026-001' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreatePurchaseRequestDto.prototype, "number", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [PurchaseItemInputDto] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PurchaseItemInputDto),
    __metadata("design:type", Array)
], CreatePurchaseRequestDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Lote de laptops ASUS ROG' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseRequestDto.prototype, "note", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://datacomp.pe/docs/factura-proveedor.pdf' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePurchaseRequestDto.prototype, "documentUrl", void 0);
class PurchaseDetailResponseDto {
    id;
    productId;
    sku;
    productName;
    quantity;
    unitCost;
    subtotal;
}
exports.PurchaseDetailResponseDto = PurchaseDetailResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], PurchaseDetailResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], PurchaseDetailResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'LAP-ASUS-001' }),
    __metadata("design:type", String)
], PurchaseDetailResponseDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptop ASUS ROG' }),
    __metadata("design:type", String)
], PurchaseDetailResponseDto.prototype, "productName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 10 }),
    __metadata("design:type", Number)
], PurchaseDetailResponseDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '4200.00' }),
    __metadata("design:type", String)
], PurchaseDetailResponseDto.prototype, "unitCost", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '42000.00' }),
    __metadata("design:type", String)
], PurchaseDetailResponseDto.prototype, "subtotal", void 0);
class PurchaseResponseDto {
    id;
    number;
    supplierId;
    supplierName;
    date;
    currency;
    subtotal;
    tax;
    total;
    status;
    receivedAt;
    details;
    createdAt;
}
exports.PurchaseResponseDto = PurchaseResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'COM-2026-001' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "number", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "supplierId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Tech Data Perú' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "supplierName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'PEN' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '42000.00' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "subtotal", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '7560.00' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "tax", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '49560.00' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'PENDIENTE', enum: ['PENDIENTE', 'RECIBIDA', 'ANULADA'] }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z', nullable: true }),
    __metadata("design:type", Object)
], PurchaseResponseDto.prototype, "receivedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [PurchaseDetailResponseDto] }),
    __metadata("design:type", Array)
], PurchaseResponseDto.prototype, "details", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z' }),
    __metadata("design:type", String)
], PurchaseResponseDto.prototype, "createdAt", void 0);
//# sourceMappingURL=purchases.dto.js.map