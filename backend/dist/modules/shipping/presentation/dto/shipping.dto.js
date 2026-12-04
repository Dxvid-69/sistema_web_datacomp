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
exports.ShippingDetailResponseDto = exports.ConfirmDeliveryRequestDto = exports.HandoverShalomRequestDto = exports.AdvanceShippingStatusDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class AdvanceShippingStatusDto {
    note;
}
exports.AdvanceShippingStatusDto = AdvanceShippingStatusDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Notes or internal comments' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdvanceShippingStatusDto.prototype, "note", void 0);
class HandoverShalomRequestDto {
    shalomOrderNumber;
    shalomCode;
    shalomKey;
    agencyOriginName;
}
exports.HandoverShalomRequestDto = HandoverShalomRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'SH-2026-998811' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HandoverShalomRequestDto.prototype, "shalomOrderNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'LIM-12345' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HandoverShalomRequestDto.prototype, "shalomCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Optional security PIN / key for Shalom agency pickup' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HandoverShalomRequestDto.prototype, "shalomKey", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Agencia Central La Victoria' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], HandoverShalomRequestDto.prototype, "agencyOriginName", void 0);
class ConfirmDeliveryRequestDto {
    deliveryNote;
    deliveryProofUrl;
}
exports.ConfirmDeliveryRequestDto = ConfirmDeliveryRequestDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Delivery observations' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfirmDeliveryRequestDto.prototype, "deliveryNote", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'URL to signed receipt or photo proof' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConfirmDeliveryRequestDto.prototype, "deliveryProofUrl", void 0);
class ShippingDetailResponseDto {
    orderId;
    deliveryMethod;
    status;
    destinationName;
    destinationDepartment;
    destinationProvince;
    destinationDistrict;
    destinationAddress;
    destinationPhone;
    destinationSchedule;
    shalomOrderNumber;
    shalomCode;
    agencyOriginName;
    agencyHandoverAt;
    customerDeliveredAt;
    deliveryNote;
    deliveryProofUrl;
}
exports.ShippingDetailResponseDto = ShippingDetailResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "orderId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "deliveryMethod", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationDepartment", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationProvince", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationDistrict", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationAddress", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationPhone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "destinationSchedule", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "shalomOrderNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "shalomCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "agencyOriginName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], ShippingDetailResponseDto.prototype, "agencyHandoverAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], ShippingDetailResponseDto.prototype, "customerDeliveredAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "deliveryNote", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], ShippingDetailResponseDto.prototype, "deliveryProofUrl", void 0);
//# sourceMappingURL=shipping.dto.js.map