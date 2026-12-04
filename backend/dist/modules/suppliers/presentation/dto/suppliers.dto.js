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
exports.SupplierResponseDto = exports.UpdateSupplierRequestDto = exports.CreateSupplierRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateSupplierRequestDto {
    name;
    ruc;
    phone;
    email;
    address;
    contact;
}
exports.CreateSupplierRequestDto = CreateSupplierRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Tech Data Perú S.A.C.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'La razón social o nombre es obligatorio.' }),
    __metadata("design:type", String)
], CreateSupplierRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '20100123456' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^[0-9]{11}$/, { message: 'El RUC debe tener 11 dígitos numéricos.' }),
    __metadata("design:type", String)
], CreateSupplierRequestDto.prototype, "ruc", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '+51 987654321' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierRequestDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ventas@techdata.pe' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateSupplierRequestDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Av. El Derby 254, Surco' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierRequestDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Ing. Carlos Mendoza' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSupplierRequestDto.prototype, "contact", void 0);
class UpdateSupplierRequestDto {
    name;
    phone;
    email;
    address;
    contact;
    active;
}
exports.UpdateSupplierRequestDto = UpdateSupplierRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Tech Data Perú S.A.C.' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '+51 987654321' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierRequestDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ventas@techdata.pe' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], UpdateSupplierRequestDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Av. El Derby 254, Surco' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierRequestDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Ing. Carlos Mendoza' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSupplierRequestDto.prototype, "contact", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateSupplierRequestDto.prototype, "active", void 0);
class SupplierResponseDto {
    id;
    name;
    ruc;
    phone;
    email;
    address;
    contact;
    active;
    createdAt;
}
exports.SupplierResponseDto = SupplierResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], SupplierResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Tech Data Perú S.A.C.' }),
    __metadata("design:type", String)
], SupplierResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '20100123456', nullable: true }),
    __metadata("design:type", Object)
], SupplierResponseDto.prototype, "ruc", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '+51 987654321', nullable: true }),
    __metadata("design:type", Object)
], SupplierResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ventas@techdata.pe', nullable: true }),
    __metadata("design:type", Object)
], SupplierResponseDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Av. El Derby 254, Surco', nullable: true }),
    __metadata("design:type", Object)
], SupplierResponseDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Ing. Carlos Mendoza', nullable: true }),
    __metadata("design:type", Object)
], SupplierResponseDto.prototype, "contact", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], SupplierResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-27T10:00:00.000Z' }),
    __metadata("design:type", String)
], SupplierResponseDto.prototype, "createdAt", void 0);
//# sourceMappingURL=suppliers.dto.js.map