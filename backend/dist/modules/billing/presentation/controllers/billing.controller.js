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
exports.BillingController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const billing_service_1 = require("../../application/services/billing.service");
const billing_dto_1 = require("../dto/billing.dto");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
let BillingController = class BillingController {
    billingService;
    constructor(billingService) {
        this.billingService = billingService;
    }
    async listReceipts() {
        return this.billingService.listReceipts();
    }
    async listSeries() {
        return this.billingService.listSeries();
    }
    async createSeries(dto) {
        return this.billingService.createSeries(dto);
    }
    async updateSeries(id, dto) {
        return this.billingService.updateSeries(id, dto);
    }
    async issueReceipt(dto) {
        return this.billingService.issueReceipt(dto);
    }
    async voidReceipt(id, dto) {
        return this.billingService.voidReceipt(id, dto);
    }
    async getReceipt(id) {
        return this.billingService.getReceiptById(id);
    }
    async getReceiptsByOrder(orderId) {
        return this.billingService.getReceiptsByOrder(orderId);
    }
};
exports.BillingController = BillingController;
__decorate([
    (0, common_1.Get)('receipts'),
    (0, swagger_1.ApiOperation)({ summary: 'List all issued and voided receipts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "listReceipts", null);
__decorate([
    (0, common_1.Get)('series'),
    (0, swagger_1.ApiOperation)({ summary: 'List all receipt series' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "listSeries", null);
__decorate([
    (0, common_1.Post)('series'),
    (0, swagger_1.ApiOperation)({ summary: 'Create receipt series' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "createSeries", null);
__decorate([
    (0, common_1.Patch)('series/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update receipt series' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, Object]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "updateSeries", null);
__decorate([
    (0, common_1.Post)('receipts'),
    (0, swagger_1.ApiOperation)({ summary: 'Issue internal receipt (Boleta / Factura) with atomic number assignment' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [billing_dto_1.IssueReceiptRequestDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "issueReceipt", null);
__decorate([
    (0, common_1.Post)('receipts/:id/void'),
    (0, swagger_1.ApiOperation)({ summary: 'Void an issued receipt with required reason' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, billing_dto_1.VoidReceiptRequestDto]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "voidReceipt", null);
__decorate([
    (0, common_1.Get)('receipts/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get receipt details by ID' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getReceipt", null);
__decorate([
    (0, common_1.Get)('orders/:orderId/receipts'),
    (0, swagger_1.ApiOperation)({ summary: 'List all receipts associated with an order' }),
    __param(0, (0, common_1.Param)('orderId', parse_bigint_pipe_1.ParseBigIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt]),
    __metadata("design:returntype", Promise)
], BillingController.prototype, "getReceiptsByOrder", null);
exports.BillingController = BillingController = __decorate([
    (0, swagger_1.ApiTags)('Billing & Receipts (Admin)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN, roles_decorator_1.AdminRole.VENTAS),
    (0, common_1.Controller)('admin/billing'),
    __metadata("design:paramtypes", [billing_service_1.BillingService])
], BillingController);
//# sourceMappingURL=billing.controller.js.map