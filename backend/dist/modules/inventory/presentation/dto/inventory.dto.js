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
exports.InventoryMovementResponseDto = exports.InventoryResponseDto = exports.AdjustStockRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class AdjustStockRequestDto {
    quantityChange;
    reason;
}
exports.AdjustStockRequestDto = AdjustStockRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, description: 'Cambio en stock: positivo aumenta, negativo disminuye' }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.NotEquals)(0, { message: 'La cantidad de ajuste no puede ser 0' }),
    __metadata("design:type", Number)
], AdjustStockRequestDto.prototype, "quantityChange", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Inventario físico anual verificado en anaquel A-3' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'El motivo del ajuste es obligatorio' }),
    __metadata("design:type", String)
], AdjustStockRequestDto.prototype, "reason", void 0);
class InventoryResponseDto {
    productId;
    sku;
    productName;
    stock;
    reservedStock;
    availableStock;
    minimumStock;
    isLowStock;
    updatedAt;
}
exports.InventoryResponseDto = InventoryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], InventoryResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'LAP-ASUS-001' }),
    __metadata("design:type", String)
], InventoryResponseDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptop ASUS ROG Strix G16' }),
    __metadata("design:type", String)
], InventoryResponseDto.prototype, "productName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15 }),
    __metadata("design:type", Number)
], InventoryResponseDto.prototype, "stock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2 }),
    __metadata("design:type", Number)
], InventoryResponseDto.prototype, "reservedStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 13 }),
    __metadata("design:type", Number)
], InventoryResponseDto.prototype, "availableStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 2 }),
    __metadata("design:type", Number)
], InventoryResponseDto.prototype, "minimumStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: false }),
    __metadata("design:type", Boolean)
], InventoryResponseDto.prototype, "isLowStock", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z' }),
    __metadata("design:type", String)
], InventoryResponseDto.prototype, "updatedAt", void 0);
class InventoryMovementResponseDto {
    id;
    productId;
    type;
    quantity;
    stockBefore;
    stockAfter;
    reservedBefore;
    reservedAfter;
    reason;
    createdAt;
}
exports.InventoryMovementResponseDto = InventoryMovementResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], InventoryMovementResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], InventoryMovementResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ENTRADA', enum: ['ENTRADA', 'SALIDA', 'AJUSTE', 'RESERVA', 'LIBERACION'] }),
    __metadata("design:type", String)
], InventoryMovementResponseDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 10 }),
    __metadata("design:type", Number)
], InventoryMovementResponseDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5 }),
    __metadata("design:type", Number)
], InventoryMovementResponseDto.prototype, "stockBefore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15 }),
    __metadata("design:type", Number)
], InventoryMovementResponseDto.prototype, "stockAfter", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 0 }),
    __metadata("design:type", Number)
], InventoryMovementResponseDto.prototype, "reservedBefore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 0 }),
    __metadata("design:type", Number)
], InventoryMovementResponseDto.prototype, "reservedAfter", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Recepción de compra C-001', nullable: true }),
    __metadata("design:type", Object)
], InventoryMovementResponseDto.prototype, "reason", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z' }),
    __metadata("design:type", String)
], InventoryMovementResponseDto.prototype, "createdAt", void 0);
//# sourceMappingURL=inventory.dto.js.map