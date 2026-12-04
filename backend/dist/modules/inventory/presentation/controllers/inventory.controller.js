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
exports.InventoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const inventory_service_1 = require("../../application/services/inventory.service");
const inventory_dto_1 = require("../dto/inventory.dto");
const pagination_query_dto_1 = require("../../../../shared/presentation/dto/pagination.query.dto");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
const current_user_decorator_1 = require("../../../../shared/presentation/decorators/current-user.decorator");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
let InventoryController = class InventoryController {
    inventoryService;
    constructor(inventoryService) {
        this.inventoryService = inventoryService;
    }
    async list(pagination) {
        return this.inventoryService.listInventory(pagination);
    }
    async listAllMovements(pagination) {
        return this.inventoryService.listAllMovements(pagination);
    }
    async getById(id) {
        return this.inventoryService.getInventory(id);
    }
    async adjust(id, dto, user) {
        return this.inventoryService.adjustStock(id, dto, BigInt(user.sub));
    }
    async listMovements(id, pagination) {
        return this.inventoryService.listMovements(id, pagination);
    }
};
exports.InventoryController = InventoryController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar inventario de productos y disponibilidad' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('movements'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos los movimientos de inventario (Kardex global)' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "listAllMovements", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Consultar inventario de un producto por ID' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "getById", null);
__decorate([
    (0, common_1.Post)(':id/adjustments'),
    (0, swagger_1.ApiOperation)({ summary: 'Realizar ajuste manual de stock (Kardex)' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, inventory_dto_1.AdjustStockRequestDto, Object]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "adjust", null);
__decorate([
    (0, common_1.Get)(':id/movements'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar movimientos de inventario (Kardex) de un producto' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], InventoryController.prototype, "listMovements", null);
exports.InventoryController = InventoryController = __decorate([
    (0, swagger_1.ApiTags)('Admin Inventory'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.ALMACEN),
    (0, common_1.Controller)('admin/inventory'),
    __metadata("design:paramtypes", [inventory_service_1.InventoryService])
], InventoryController);
//# sourceMappingURL=inventory.controller.js.map