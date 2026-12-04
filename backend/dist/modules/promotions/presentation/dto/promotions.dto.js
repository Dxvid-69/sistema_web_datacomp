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
exports.CouponResponseDto = exports.ValidateCouponRequestDto = exports.CreateCouponRequestDto = exports.PromotionResponseDto = exports.CreatePromotionRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreatePromotionRequestDto {
    productId;
    name;
    description;
    discountPercentage;
    startsAt;
    endsAt;
}
exports.CreatePromotionRequestDto = CreatePromotionRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreatePromotionRequestDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Cyber Datacomp 2026' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreatePromotionRequestDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Descuento especial por campaña' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePromotionRequestDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 15.0, description: 'Porcentaje de descuento (0 < x <= 100)' }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreatePromotionRequestDto.prototype, "discountPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-28T00:00:00.000Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreatePromotionRequestDto.prototype, "startsAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-12-05T23:59:59.000Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreatePromotionRequestDto.prototype, "endsAt", void 0);
class PromotionResponseDto {
    id;
    productId;
    name;
    description;
    discountPercentage;
    startsAt;
    endsAt;
    active;
}
exports.PromotionResponseDto = PromotionResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], PromotionResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], PromotionResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Cyber Datacomp 2026' }),
    __metadata("design:type", String)
], PromotionResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Descuento especial...', nullable: true }),
    __metadata("design:type", Object)
], PromotionResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '15.00' }),
    __metadata("design:type", String)
], PromotionResponseDto.prototype, "discountPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-28T00:00:00.000Z' }),
    __metadata("design:type", String)
], PromotionResponseDto.prototype, "startsAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-12-05T23:59:59.000Z' }),
    __metadata("design:type", String)
], PromotionResponseDto.prototype, "endsAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], PromotionResponseDto.prototype, "active", void 0);
class CreateCouponRequestDto {
    code;
    discountPercentage;
    minimumPurchase;
    maxUses;
    startDate;
    endDate;
}
exports.CreateCouponRequestDto = CreateCouponRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'BLACKFRIDAY2026' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 10.0, description: 'Porcentaje de descuento 1-100' }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateCouponRequestDto.prototype, "discountPercentage", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 100.0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateCouponRequestDto.prototype, "minimumPurchase", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 500 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsPositive)(),
    __metadata("design:type", Number)
], CreateCouponRequestDto.prototype, "maxUses", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '2026-11-28T00:00:00.000Z' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: '2026-12-01T23:59:59.000Z' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateCouponRequestDto.prototype, "endDate", void 0);
class ValidateCouponRequestDto {
    code;
    subtotal;
}
exports.ValidateCouponRequestDto = ValidateCouponRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'DATACOMP10' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], ValidateCouponRequestDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 250.0 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ValidateCouponRequestDto.prototype, "subtotal", void 0);
class CouponResponseDto {
    id;
    code;
    discountPercentage;
    minimumPurchase;
    maxUses;
    currentUses;
    active;
    startDate;
    endDate;
}
exports.CouponResponseDto = CouponResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: '1' }),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'DATACOMP10' }),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '10.00' }),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "discountPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '100.00' }),
    __metadata("design:type", String)
], CouponResponseDto.prototype, "minimumPurchase", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1000, nullable: true }),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "maxUses", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 45, description: 'Usos actuales contabilizados' }),
    __metadata("design:type", Number)
], CouponResponseDto.prototype, "currentUses", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    __metadata("design:type", Boolean)
], CouponResponseDto.prototype, "active", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-11-28T00:00:00.000Z', nullable: true }),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2026-12-05T23:59:59.000Z', nullable: true }),
    __metadata("design:type", Object)
], CouponResponseDto.prototype, "endDate", void 0);
//# sourceMappingURL=promotions.dto.js.map