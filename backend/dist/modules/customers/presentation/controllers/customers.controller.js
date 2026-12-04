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
exports.CustomersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const customers_service_1 = require("../../application/services/customers.service");
const customers_dto_1 = require("../dto/customers.dto");
const pagination_query_dto_1 = require("../../../../shared/presentation/dto/pagination.query.dto");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
const current_user_decorator_1 = require("../../../../shared/presentation/decorators/current-user.decorator");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
let CustomersController = class CustomersController {
    customersService;
    constructor(customersService) {
        this.customersService = customersService;
    }
    async getMyProfile(user) {
        return this.customersService.getProfile(BigInt(user.sub));
    }
    async updateMyProfile(user, dto) {
        return this.customersService.updateProfile(BigInt(user.sub), dto);
    }
    async listFavorites(user) {
        return this.customersService.listFavorites(BigInt(user.sub));
    }
    async addFavorite(user, productId) {
        return this.customersService.addFavorite(BigInt(user.sub), productId);
    }
    async removeFavorite(user, productId) {
        return this.customersService.removeFavorite(BigInt(user.sub), productId);
    }
    async listAllForAdmin(pagination) {
        return this.customersService.listCustomersAdmin(pagination);
    }
};
exports.CustomersController = CustomersController;
__decorate([
    (0, common_1.Get)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener perfil del cliente autenticado' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Patch)('me'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar perfil del cliente autenticado' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, customers_dto_1.UpdateCustomerProfileRequestDto]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "updateMyProfile", null);
__decorate([
    (0, common_1.Get)('me/favorites'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar productos favoritos del cliente' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "listFavorites", null);
__decorate([
    (0, common_1.Post)('me/favorites/:productId'),
    (0, swagger_1.ApiOperation)({ summary: 'Agregar producto a favoritos' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('productId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "addFavorite", null);
__decorate([
    (0, common_1.Delete)('me/favorites/:productId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remover producto de favoritos' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('productId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, BigInt]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "removeFavorite", null);
__decorate([
    (0, common_1.Get)('admin/all'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.VENTAS),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos los clientes (Acceso administrativo)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], CustomersController.prototype, "listAllForAdmin", null);
exports.CustomersController = CustomersController = __decorate([
    (0, swagger_1.ApiTags)('Customers'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('customers'),
    __metadata("design:paramtypes", [customers_service_1.CustomersService])
], CustomersController);
//# sourceMappingURL=customers.controller.js.map