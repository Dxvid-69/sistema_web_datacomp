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
exports.FavoriteProductDto = exports.CustomerProfileResponseDto = exports.UpdateCustomerProfileRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class UpdateCustomerProfileRequestDto {
    name;
    phone;
    documentType;
    documentNumber;
}
exports.UpdateCustomerProfileRequestDto = UpdateCustomerProfileRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Juan Pérez García', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateCustomerProfileRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '+51 987654321', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateCustomerProfileRequestDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'DNI', required: false, enum: ['DNI', 'RUC'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['DNI', 'RUC'], { message: 'El tipo de documento debe ser DNI o RUC' }),
    __metadata("design:type", String)
], UpdateCustomerProfileRequestDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '12345678', required: false }),
    (0, class_validator_1.ValidateIf)((o) => o.documentType !== undefined),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateCustomerProfileRequestDto.prototype, "documentNumber", void 0);
class CustomerProfileResponseDto {
    id;
    name;
    email;
    phone;
    documentType;
    documentNumber;
    registered;
    active;
    createdAt;
}
exports.CustomerProfileResponseDto = CustomerProfileResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], CustomerProfileResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Juan Pérez' }),
    __metadata("design:type", String)
], CustomerProfileResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'juan.perez@example.com', nullable: true }),
    __metadata("design:type", Object)
], CustomerProfileResponseDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '+51 987654321', nullable: true }),
    __metadata("design:type", Object)
], CustomerProfileResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'DNI', nullable: true }),
    __metadata("design:type", Object)
], CustomerProfileResponseDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '12345678', nullable: true }),
    __metadata("design:type", Object)
], CustomerProfileResponseDto.prototype, "documentNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], CustomerProfileResponseDto.prototype, "registered", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], CustomerProfileResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z' }),
    __metadata("design:type", String)
], CustomerProfileResponseDto.prototype, "createdAt", void 0);
class FavoriteProductDto {
    id;
    sku;
    name;
    imagen_url;
    price;
    discount;
    addedAt;
}
exports.FavoriteProductDto = FavoriteProductDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], FavoriteProductDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'LAP-ASUS-001' }),
    __metadata("design:type", String)
], FavoriteProductDto.prototype, "sku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Laptop ASUS ROG' }),
    __metadata("design:type", String)
], FavoriteProductDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80', nullable: true }),
    __metadata("design:type", Object)
], FavoriteProductDto.prototype, "imagen_url", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '5299.00' }),
    __metadata("design:type", String)
], FavoriteProductDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '5.00' }),
    __metadata("design:type", String)
], FavoriteProductDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z' }),
    __metadata("design:type", String)
], FavoriteProductDto.prototype, "addedAt", void 0);
//# sourceMappingURL=customers.dto.js.map