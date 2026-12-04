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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const users_service_1 = require("../../application/services/users.service");
const users_dto_1 = require("../dto/users.dto");
const pagination_query_dto_1 = require("../../../../shared/presentation/dto/pagination.query.dto");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
let UsersController = class UsersController {
    usersService;
    constructor(usersService) {
        this.usersService = usersService;
    }
    async create(dto) {
        return this.usersService.createUser(dto);
    }
    async list(pagination) {
        return this.usersService.listUsers(pagination);
    }
    async listRoles() {
        return this.usersService.listRoles();
    }
    async getById(id) {
        return this.usersService.getUserById(id);
    }
    async update(id, dto) {
        return this.usersService.updateUser(id, dto);
    }
    async assignRole(id, dto) {
        return this.usersService.assignRole(id, dto);
    }
    async removeRole(id, roleCode) {
        return this.usersService.removeRole(id, roleCode.toUpperCase());
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Crear nuevo usuario del personal administrativo' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [users_dto_1.CreateUserRequestDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Listar usuarios administrativos' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_query_dto_1.PaginationQueryDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('roles/all'),
    (0, swagger_1.ApiOperation)({ summary: 'Listar todos los roles disponibles del sistema' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "listRoles", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Obtener detalle de usuario por ID' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getById", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Actualizar datos de usuario administrativo' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, users_dto_1.UpdateUserRequestDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/roles'),
    (0, swagger_1.ApiOperation)({ summary: 'Asignar rol a usuario' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, users_dto_1.AssignRoleRequestDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "assignRole", null);
__decorate([
    (0, common_1.Delete)(':id/roles/:roleCode'),
    (0, swagger_1.ApiOperation)({ summary: 'Remover rol a usuario' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Param)('roleCode')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "removeRole", null);
exports.UsersController = UsersController = __decorate([
    (0, swagger_1.ApiTags)('Admin Users'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Controller)('admin/users'),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
//# sourceMappingURL=users.controller.js.map