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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const shipping_service_1 = require("../../application/services/shipping.service");
const shipping_dto_1 = require("../dto/shipping.dto");
const current_user_decorator_1 = require("../../../../shared/presentation/decorators/current-user.decorator");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
let ShippingController = class ShippingController {
    shippingService;
    constructor(shippingService) {
        this.shippingService = shippingService;
    }
    async listShippings() {
        return this.shippingService.listShippings();
    }
    async getShipping(orderId) {
        return this.shippingService.getShipping(orderId);
    }
    async startPreparation(user, orderId) {
        return this.shippingService.startPreparation(orderId, BigInt(user.sub));
    }
    async markReady(user, orderId) {
        return this.shippingService.markReadyForDispatch(orderId, BigInt(user.sub));
    }
    async handoverToShalom(user, orderId, dto) {
        return this.shippingService.handoverToShalom(orderId, dto, BigInt(user.sub));
    }
    async confirmDelivery(user, orderId, dto) {
        return this.shippingService.confirmDelivery(orderId, dto, BigInt(user.sub));
    }
};
exports.ShippingController = ShippingController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all shipments across orders' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ShippingController.prototype, "listShippings", null);
__decorate([
    (0, common_1.Get)(':orderId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get shipment tracking details for an order' }),
    __param(0, (0, common_1.Param)('orderId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], ShippingController.prototype, "getShipping", null);
__decorate([
    (0, common_1.Post)(':orderId/prepare'),
    (0, swagger_1.ApiOperation)({ summary: 'Advance shipment from PENDIENTE to PREPARANDO' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('orderId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt]),
    __metadata("design:returntype", Promise)
], ShippingController.prototype, "startPreparation", null);
__decorate([
    (0, common_1.Post)(':orderId/ready'),
    (0, swagger_1.ApiOperation)({ summary: 'Advance shipment from PREPARANDO to LISTO_DESPACHO' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('orderId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt]),
    __metadata("design:returntype", Promise)
], ShippingController.prototype, "markReady", null);
__decorate([
    (0, common_1.Post)(':orderId/handover-shalom'),
    (0, swagger_1.ApiOperation)({ summary: 'Advance shipment to ENTREGADO_A_SHALOM (requires Shalom guide and security PIN)' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('orderId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt, shipping_dto_1.HandoverShalomRequestDto]),
    __metadata("design:returntype", Promise)
], ShippingController.prototype, "handoverToShalom", null);
__decorate([
    (0, common_1.Post)(':orderId/confirm-delivery'),
    (0, swagger_1.ApiOperation)({ summary: 'Confirm delivery to customer (ENTREGADO_CLIENTE). Completes the order.' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('orderId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt, shipping_dto_1.ConfirmDeliveryRequestDto]),
    __metadata("design:returntype", Promise)
], ShippingController.prototype, "confirmDelivery", null);
exports.ShippingController = ShippingController = __decorate([
    (0, swagger_1.ApiTags)('Shipping & Logistics (Almacén & Admin)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Controller)('admin/shipping'),
    __metadata("design:paramtypes", [shipping_service_1.ShippingService])
], ShippingController);
//# sourceMappingURL=shipping.controller.js.map