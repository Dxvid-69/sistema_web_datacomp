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
exports.CartsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const carts_service_1 = require("../../application/services/carts.service");
const carts_dto_1 = require("../dto/carts.dto");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
const current_user_decorator_1 = require("../../../../shared/presentation/decorators/current-user.decorator");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
let CartsController = class CartsController {
    cartsService;
    constructor(cartsService) {
        this.cartsService = cartsService;
    }
    assertCustomer(user) {
        if (!user?.sub || user.actorType !== 'CUSTOMER') {
            throw new common_1.ForbiddenException('Debes iniciar sesión con tu cuenta de cliente para usar el carrito.');
        }
        return BigInt(user.sub);
    }
    async getOrCreateCart(user) {
        const customerId = this.assertCustomer(user);
        const result = await this.cartsService.getOrCreateCart(customerId, undefined);
        const summary = await this.cartsService.getCartSummary(result.id);
        return summary;
    }
    async getCart(user, id, couponCode) {
        this.assertCustomer(user);
        return this.cartsService.getCartSummary(id, couponCode);
    }
    async addItem(user, id, dto) {
        this.assertCustomer(user);
        return this.cartsService.addItem(id, BigInt(dto.productId), dto.quantity);
    }
    async updateItem(user, id, itemId, dto) {
        this.assertCustomer(user);
        return this.cartsService.updateItem(id, itemId, dto.quantity);
    }
    async removeItem(user, id, itemId) {
        this.assertCustomer(user);
        return this.cartsService.removeItem(id, itemId);
    }
    async mergeCart(user, dto) {
        const customerId = this.assertCustomer(user);
        return this.cartsService.mergeGuestCart(customerId, dto.guestToken);
    }
};
exports.CartsController = CartsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get or create an active cart for authenticated customer' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CartsController.prototype, "getOrCreateCart", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get cart details and pricing breakdown' }),
    (0, swagger_1.ApiQuery)({ name: 'coupon', required: false, description: 'Optional coupon code to preview discount' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(2, (0, common_1.Query)('coupon')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt, String]),
    __metadata("design:returntype", Promise)
], CartsController.prototype, "getCart", null);
__decorate([
    (0, common_1.Post)(':id/items'),
    (0, swagger_1.ApiOperation)({ summary: 'Add product to cart' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt, carts_dto_1.AddCartItemRequestDto]),
    __metadata("design:returntype", Promise)
], CartsController.prototype, "addItem", null);
__decorate([
    (0, common_1.Patch)(':id/items/:itemId'),
    (0, swagger_1.ApiOperation)({ summary: 'Update item quantity in cart' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(2, (0, common_1.Param)('itemId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt, BigInt, carts_dto_1.UpdateCartItemRequestDto]),
    __metadata("design:returntype", Promise)
], CartsController.prototype, "updateItem", null);
__decorate([
    (0, common_1.Delete)(':id/items/:itemId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove item from cart' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(2, (0, common_1.Param)('itemId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt, BigInt]),
    __metadata("design:returntype", Promise)
], CartsController.prototype, "removeItem", null);
__decorate([
    (0, common_1.Post)('merge'),
    (0, swagger_1.ApiOperation)({ summary: 'Merge guest cart items into authenticated customer cart' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, carts_dto_1.MergeCartRequestDto]),
    __metadata("design:returntype", Promise)
], CartsController.prototype, "mergeCart", null);
exports.CartsController = CartsController = __decorate([
    (0, swagger_1.ApiTags)('Carts'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('carts'),
    __metadata("design:paramtypes", [carts_service_1.CartsService])
], CartsController);
//# sourceMappingURL=carts.controller.js.map