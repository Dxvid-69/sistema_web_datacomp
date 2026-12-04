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
exports.CancelOrderRequestDto = exports.ListOrdersQueryDto = exports.OrderSummaryResponseDto = exports.OrderResponseDto = exports.OrderEventResponseDto = exports.OrderShippingResponseDto = exports.OrderConsigneeResponseDto = exports.OrderBillingResponseDto = exports.OrderDetailResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const pagination_query_dto_1 = require("../../../../shared/presentation/dto/pagination.query.dto");
class OrderDetailResponseDto {
    id;
    productId;
    productSku;
    productName;
    imageUrl;
    brand;
    quantity;
    unitPrice;
    discountPercentage;
    discount;
    tax;
    total;
}
exports.OrderDetailResponseDto = OrderDetailResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "productId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "productSku", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "productName", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Object)
], OrderDetailResponseDto.prototype, "imageUrl", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "brand", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], OrderDetailResponseDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "unitPrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "discountPercentage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "tax", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderDetailResponseDto.prototype, "total", void 0);
class OrderBillingResponseDto {
    receiptType;
    documentType;
    documentNumber;
    legalName;
    phone;
    email;
    taxAddress;
}
exports.OrderBillingResponseDto = OrderBillingResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "receiptType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "documentNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "legalName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderBillingResponseDto.prototype, "taxAddress", void 0);
class OrderConsigneeResponseDto {
    fullName;
    documentType;
    documentNumber;
    phone;
}
exports.OrderConsigneeResponseDto = OrderConsigneeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderConsigneeResponseDto.prototype, "fullName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderConsigneeResponseDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderConsigneeResponseDto.prototype, "documentNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderConsigneeResponseDto.prototype, "phone", void 0);
class OrderShippingResponseDto {
    deliveryMethod;
    status;
    destinationName;
    destinationDepartment;
    destinationProvince;
    destinationDistrict;
    destinationAddress;
    destinationPhone;
    shalomOrderNumber;
    shalomCode;
}
exports.OrderShippingResponseDto = OrderShippingResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "deliveryMethod", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "destinationName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "destinationDepartment", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "destinationProvince", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "destinationDistrict", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "destinationAddress", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "destinationPhone", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "shalomOrderNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderShippingResponseDto.prototype, "shalomCode", void 0);
class OrderEventResponseDto {
    id;
    origin;
    eventType;
    stateBefore;
    stateNew;
    description;
    occurredAt;
}
exports.OrderEventResponseDto = OrderEventResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderEventResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderEventResponseDto.prototype, "origin", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderEventResponseDto.prototype, "eventType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderEventResponseDto.prototype, "stateBefore", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderEventResponseDto.prototype, "stateNew", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderEventResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], OrderEventResponseDto.prototype, "occurredAt", void 0);
class OrderResponseDto {
    id;
    number;
    status;
    currency;
    subtotal;
    discount;
    shippingCost;
    tax;
    total;
    reservationExpiresAt;
    customerNotes;
    createdAt;
    invoiceNumber;
    details;
    billing;
    consignee;
    shipping;
    events;
}
exports.OrderResponseDto = OrderResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "number", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "subtotal", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "shippingCost", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "tax", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", Date)
], OrderResponseDto.prototype, "reservationExpiresAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "customerNotes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], OrderResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderResponseDto.prototype, "invoiceNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [OrderDetailResponseDto] }),
    __metadata("design:type", Array)
], OrderResponseDto.prototype, "details", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: OrderBillingResponseDto }),
    __metadata("design:type", OrderBillingResponseDto)
], OrderResponseDto.prototype, "billing", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: OrderConsigneeResponseDto }),
    __metadata("design:type", OrderConsigneeResponseDto)
], OrderResponseDto.prototype, "consignee", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: OrderShippingResponseDto }),
    __metadata("design:type", OrderShippingResponseDto)
], OrderResponseDto.prototype, "shipping", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ type: [OrderEventResponseDto] }),
    __metadata("design:type", Array)
], OrderResponseDto.prototype, "events", void 0);
class OrderSummaryResponseDto {
    id;
    number;
    status;
    currency;
    total;
    totalItems;
    createdAt;
    subtotal;
    discount;
    shippingCost;
    invoiceNumber;
    shipping;
    consignee;
    details;
}
exports.OrderSummaryResponseDto = OrderSummaryResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "number", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "currency", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], OrderSummaryResponseDto.prototype, "totalItems", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Date)
], OrderSummaryResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "subtotal", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "discount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "shippingCost", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    __metadata("design:type", String)
], OrderSummaryResponseDto.prototype, "invoiceNumber", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: OrderShippingResponseDto }),
    __metadata("design:type", OrderShippingResponseDto)
], OrderSummaryResponseDto.prototype, "shipping", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: OrderConsigneeResponseDto }),
    __metadata("design:type", OrderConsigneeResponseDto)
], OrderSummaryResponseDto.prototype, "consignee", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ type: [OrderDetailResponseDto] }),
    __metadata("design:type", Array)
], OrderSummaryResponseDto.prototype, "details", void 0);
class ListOrdersQueryDto extends pagination_query_dto_1.PaginationQueryDto {
    status;
}
exports.ListOrdersQueryDto = ListOrdersQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Filter by order status' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ListOrdersQueryDto.prototype, "status", void 0);
class CancelOrderRequestDto {
    reason;
}
exports.CancelOrderRequestDto = CancelOrderRequestDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Reason for cancellation' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CancelOrderRequestDto.prototype, "reason", void 0);
//# sourceMappingURL=orders.dto.js.map