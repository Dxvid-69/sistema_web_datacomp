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
exports.OperationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const public_decorator_1 = require("../../../shared/presentation/decorators/public.decorator");
const jwt_auth_guard_1 = require("../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../shared/presentation/decorators/roles.decorator");
const current_user_decorator_1 = require("../../../shared/presentation/decorators/current-user.decorator");
const parse_bigint_pipe_1 = require("../../../shared/presentation/pipes/parse-bigint.pipe");
const operations_service_1 = require("../application/services/operations.service");
class CreateClaimDto {
    type;
    customerName;
    documentType;
    documentNumber;
    email;
    phone;
    orderNumber;
    detail;
    consumerRequest;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "customerName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "documentType", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "documentNumber", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "orderNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "detail", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateClaimDto.prototype, "consumerRequest", void 0);
class RespondClaimDto {
    status;
    providerResponse;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], RespondClaimDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RespondClaimDto.prototype, "providerResponse", void 0);
class CreateRmaDto {
    orderNumber;
    productSku;
    productName;
    serialNumber;
    reason;
    customerEmail;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateRmaDto.prototype, "orderNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateRmaDto.prototype, "productSku", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateRmaDto.prototype, "productName", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateRmaDto.prototype, "serialNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateRmaDto.prototype, "reason", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateRmaDto.prototype, "customerEmail", void 0);
class UpdateRmaDto {
    status;
    diagnosis;
    resolution;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UpdateRmaDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRmaDto.prototype, "diagnosis", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateRmaDto.prototype, "resolution", void 0);
class SubscribeStockAlertDto {
    productId;
    email;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SubscribeStockAlertDto.prototype, "productId", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], SubscribeStockAlertDto.prototype, "email", void 0);
class GenerateQuotePdfDto {
    customerName;
    documentNumber;
    items;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateQuotePdfDto.prototype, "customerName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateQuotePdfDto.prototype, "documentNumber", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], GenerateQuotePdfDto.prototype, "items", void 0);
class UploadImageDto {
    filename;
    base64Data;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UploadImageDto.prototype, "filename", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], UploadImageDto.prototype, "base64Data", void 0);
let OperationsController = class OperationsController {
    operationsService;
    constructor(operationsService) {
        this.operationsService = operationsService;
    }
    createClaim(dto) {
        return this.operationsService.createClaim(dto);
    }
    listClaims() {
        return this.operationsService.listClaims();
    }
    respondClaim(id, dto) {
        return this.operationsService.respondClaim(id, dto);
    }
    createRma(dto, user) {
        return this.operationsService.createRma(dto, BigInt(user.sub), user.email);
    }
    listMyRma(user) {
        return this.operationsService.listMyRma(BigInt(user.sub), user.email);
    }
    listAllRma() {
        return this.operationsService.listAllRma();
    }
    updateRma(id, dto) {
        return this.operationsService.updateRma(id, dto);
    }
    subscribeStockAlert(dto) {
        return this.operationsService.subscribeStockAlert(BigInt(dto.productId), dto.email);
    }
    lookupDocument(type, number) {
        return this.operationsService.lookupDocument(type, number);
    }
    async downloadQuotePdf(dto, res) {
        const buffer = await this.operationsService.generateQuotePdf(dto);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="COTIZACION_DATACOMP.pdf"');
        res.send(buffer);
    }
    exportSalesCsv() {
        return this.operationsService.exportSalesCsv();
    }
    exportKardexCsv() {
        return this.operationsService.exportKardexCsv();
    }
    uploadProductImage(dto) {
        return this.operationsService.saveUploadedImage(dto);
    }
};
exports.OperationsController = OperationsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('claims'),
    (0, swagger_1.ApiOperation)({ summary: 'Registra un reclamo o queja en el Libro de Reclamaciones Virtual' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateClaimDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "createClaim", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Get)('admin/claims'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "listClaims", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('admin/claims/:id'),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, RespondClaimDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "respondClaim", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('rma'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateRmaDto, Object]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "createRma", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('rma/me'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "listMyRma", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Get)('admin/rma'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "listAllRma", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Patch)('admin/rma/:id'),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, UpdateRmaDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "updateRma", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('catalog/stock-alerts'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [SubscribeStockAlertDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "subscribeStockAlert", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('customers/lookup/:type/:number'),
    __param(0, (0, common_1.Param)('type')),
    __param(1, (0, common_1.Param)('number')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "lookupDocument", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('orders/quote-pdf'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GenerateQuotePdfDto, Object]),
    __metadata("design:returntype", Promise)
], OperationsController.prototype, "downloadQuotePdf", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Get)('admin/billing/export-sales-csv'),
    (0, common_1.Header)('Content-Type', 'text/csv; charset=utf-8'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="registro_ventas_datacomp.csv"'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "exportSalesCsv", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Get)('admin/inventory/export-kardex-csv'),
    (0, common_1.Header)('Content-Type', 'text/csv; charset=utf-8'),
    (0, common_1.Header)('Content-Disposition', 'attachment; filename="kardex_inventario_datacomp.csv"'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "exportKardexCsv", null);
__decorate([
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Post)('admin/products/upload-image'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [UploadImageDto]),
    __metadata("design:returntype", void 0)
], OperationsController.prototype, "uploadProductImage", null);
exports.OperationsController = OperationsController = __decorate([
    (0, swagger_1.ApiTags)('Operations (Claims, RMA, Lookup, Exports, Media)'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [operations_service_1.OperationsService])
], OperationsController);
//# sourceMappingURL=operations.controller.js.map