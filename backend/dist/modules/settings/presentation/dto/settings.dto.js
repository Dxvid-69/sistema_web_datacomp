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
exports.StoreSettingResponseDto = exports.UpdateStoreSettingRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class UpdateStoreSettingRequestDto {
    name;
    businessName;
    ruc;
    contactEmail;
    phone;
    address;
    taxPercentage;
    logoUrl;
    status;
}
exports.UpdateStoreSettingRequestDto = UpdateStoreSettingRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Datacomp Technologies' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'DATACOMP S.A.C.' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "businessName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '20601234567' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^[0-9]{11}$/, { message: 'El RUC debe tener 11 dígitos numéricos' }),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "ruc", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'contacto@datacomp.pe' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "contactEmail", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '+51 987654321' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Av. Garcilaso de la Vega 1348, Lima' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 18.0, description: 'Porcentaje de impuesto IGV (0-100)' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], UpdateStoreSettingRequestDto.prototype, "taxPercentage", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'https://datacomp.pe/logo.png' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "logoUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'ACTIVA', enum: ['ACTIVA', 'MANTENIMIENTO'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['ACTIVA', 'MANTENIMIENTO']),
    __metadata("design:type", String)
], UpdateStoreSettingRequestDto.prototype, "status", void 0);
class StoreSettingResponseDto {
    id;
    name;
    slug;
    businessName;
    ruc;
    contactEmail;
    phone;
    address;
    currency;
    timezone;
    taxPercentage;
    logoUrl;
    status;
}
exports.StoreSettingResponseDto = StoreSettingResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1 }),
    __metadata("design:type", Number)
], StoreSettingResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Datacomp Technologies' }),
    __metadata("design:type", String)
], StoreSettingResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'datacomp-pe' }),
    __metadata("design:type", String)
], StoreSettingResponseDto.prototype, "slug", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'DATACOMP S.A.C.', nullable: true }),
    __metadata("design:type", Object)
], StoreSettingResponseDto.prototype, "businessName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '20601234567', nullable: true }),
    __metadata("design:type", Object)
], StoreSettingResponseDto.prototype, "ruc", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'contacto@datacomp.pe', nullable: true }),
    __metadata("design:type", Object)
], StoreSettingResponseDto.prototype, "contactEmail", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '+51 987654321', nullable: true }),
    __metadata("design:type", Object)
], StoreSettingResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Av. Garcilaso de la Vega 1348, Lima', nullable: true }),
    __metadata("design:type", Object)
], StoreSettingResponseDto.prototype, "address", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'PEN' }),
    __metadata("design:type", String)
], StoreSettingResponseDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'America/Lima' }),
    __metadata("design:type", String)
], StoreSettingResponseDto.prototype, "timezone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '18.00' }),
    __metadata("design:type", String)
], StoreSettingResponseDto.prototype, "taxPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'https://datacomp.pe/logo.png', nullable: true }),
    __metadata("design:type", Object)
], StoreSettingResponseDto.prototype, "logoUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ACTIVA' }),
    __metadata("design:type", String)
], StoreSettingResponseDto.prototype, "status", void 0);
//# sourceMappingURL=settings.dto.js.map