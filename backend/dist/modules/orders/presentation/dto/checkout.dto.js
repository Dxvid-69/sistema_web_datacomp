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
exports.CheckoutResponseDto = exports.CreateCheckoutRequestDto = exports.ConsigneeRequestDto = exports.BillingRequestDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const order_status_enum_1 = require("../../domain/enums/order-status.enum");
class BillingRequestDto {
    receiptType;
    documentType;
    documentNumber;
    legalName;
    phone;
    email;
    taxAddress;
}
exports.BillingRequestDto = BillingRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: order_status_enum_1.ReceiptType, example: order_status_enum_1.ReceiptType.BOLETA }),
    (0, class_validator_1.IsEnum)(order_status_enum_1.ReceiptType),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "receiptType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: order_status_enum_1.BillingDocumentType, example: order_status_enum_1.BillingDocumentType.DNI }),
    (0, class_validator_1.IsEnum)(order_status_enum_1.BillingDocumentType),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '72345678' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(8, 20),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "documentNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Juan Pérez García' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "legalName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '987654321' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'cliente@example.com' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'Av. Las Flores 123, San Isidro, Lima' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BillingRequestDto.prototype, "taxAddress", void 0);
class ConsigneeRequestDto {
    fullName;
    documentType;
    documentNumber;
    phone;
}
exports.ConsigneeRequestDto = ConsigneeRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Carlos Mendoza' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConsigneeRequestDto.prototype, "fullName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: order_status_enum_1.ConsigneeDocumentType, example: order_status_enum_1.ConsigneeDocumentType.DNI }),
    (0, class_validator_1.IsEnum)(order_status_enum_1.ConsigneeDocumentType),
    __metadata("design:type", String)
], ConsigneeRequestDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '45678912' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConsigneeRequestDto.prototype, "documentNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '912345678' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConsigneeRequestDto.prototype, "phone", void 0);
class CreateCheckoutRequestDto {
    cartId;
    deliveryMethod;
    pickupLocationId;
    shalomAgencyId;
    couponCode;
    customerNotes;
    billing;
    consignee;
    successUrl;
    cancelUrl;
}
exports.CreateCheckoutRequestDto = CreateCheckoutRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'ID of the active cart to checkout' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "cartId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: order_status_enum_1.DeliveryMethod, example: order_status_enum_1.DeliveryMethod.RETIRO }),
    (0, class_validator_1.IsEnum)(order_status_enum_1.DeliveryMethod),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "deliveryMethod", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Required if deliveryMethod is RETIRO' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "pickupLocationId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Required if deliveryMethod is ENVIO' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "shalomAgencyId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ example: 'BIENVENIDO10' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "couponCode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Optional instructions or delivery notes' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "customerNotes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: BillingRequestDto }),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => BillingRequestDto),
    __metadata("design:type", BillingRequestDto)
], CreateCheckoutRequestDto.prototype, "billing", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: ConsigneeRequestDto }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)(),
    (0, class_transformer_1.Type)(() => ConsigneeRequestDto),
    __metadata("design:type", ConsigneeRequestDto)
], CreateCheckoutRequestDto.prototype, "consignee", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'URL de retorno tras pago exitoso en Stripe' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "successUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'URL de retorno si el cliente cancela en Stripe' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCheckoutRequestDto.prototype, "cancelUrl", void 0);
class CheckoutResponseDto {
    orderId;
    orderNumber;
    status;
    currency;
    subtotal;
    discount;
    shippingCost;
    tax;
    total;
    reservationExpiresAt;
    clientSecret;
    checkoutUrl;
    stripeSessionId;
}
exports.CheckoutResponseDto = CheckoutResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "orderId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "orderNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "subtotal", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "shippingCost", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "tax", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "reservationExpiresAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stripe client secret for Elements confirmation' }),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "clientSecret", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stripe Hosted Checkout URL for redirection' }),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "checkoutUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stripe Checkout Session ID' }),
    __metadata("design:type", String)
], CheckoutResponseDto.prototype, "stripeSessionId", void 0);
//# sourceMappingURL=checkout.dto.js.map