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
exports.PromotionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const promotions_service_1 = require("../../application/services/promotions.service");
const promotions_dto_1 = require("../dto/promotions.dto");
const public_decorator_1 = require("../../../../shared/presentation/decorators/public.decorator");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
let PromotionsController = class PromotionsController {
    promotionsService;
    constructor(promotionsService) {
        this.promotionsService = promotionsService;
    }
    async listActivePromotions() {
        return this.promotionsService.listActivePromotions();
    }
    async validateCoupon(dto) {
        return this.promotionsService.validateCoupon(dto);
    }
    async listAllPromotions() {
        return this.promotionsService.listAllPromotions();
    }
    async createPromotion(dto) {
        return this.promotionsService.createPromotion(dto);
    }
    async updatePromotion(id, dto) {
        return this.promotionsService.updatePromotion(id, dto);
    }
    async createCoupon(dto) {
        return this.promotionsService.createCoupon(dto);
    }
    async listCoupons() {
        return this.promotionsService.listCoupons();
    }
    async updateCoupon(id, dto) {
        return this.promotionsService.updateCoupon(id, dto);
    }
    async deactivateCoupon(id) {
        return this.promotionsService.deactivateCoupon(id);
    }
};
exports.PromotionsController = PromotionsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('promotions'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar promociones vigentes por producto' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "listActivePromotions", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('promotions/coupons/validate'),
    (0, swagger_1.ApiOperation)({ summary: 'Validar vigencia, montos y límites de un cupón' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [promotions_dto_1.ValidateCouponRequestDto]),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "validateCoupon", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('admin/promotions'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todas las promociones (activas, programadas e inactivas)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "listAllPromotions", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('admin/promotions'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear promoción por producto (con validación GiST)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [promotions_dto_1.CreatePromotionRequestDto]),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "createPromotion", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('admin/promotions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar promoción por producto' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, Object]),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "updatePromotion", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('admin/coupons'),
    (0, swagger_1.ApiOperation)({ summary: 'Crear nuevo cupón de descuento' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [promotions_dto_1.CreateCouponRequestDto]),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "createCoupon", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Get)('admin/coupons'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar cupones y estadísticas de uso' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "listCoupons", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('admin/coupons/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar cupón de descuento' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, Object]),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "updateCoupon", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('admin/coupons/:id/deactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Desactivar cupón de descuento' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], PromotionsController.prototype, "deactivateCoupon", null);
exports.PromotionsController = PromotionsController = __decorate([
    (0, swagger_1.ApiTags)('Promotions & Coupons'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [promotions_service_1.PromotionsService])
], PromotionsController);
//# sourceMappingURL=promotions.controller.js.map