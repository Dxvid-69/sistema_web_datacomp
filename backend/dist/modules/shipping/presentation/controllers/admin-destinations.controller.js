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
exports.AdminDestinationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const destinations_service_1 = require("../../application/services/destinations.service");
const destinations_dto_1 = require("../dto/destinations.dto");
const parse_bigint_pipe_1 = require("../../../../shared/presentation/pipes/parse-bigint.pipe");
const jwt_auth_guard_1 = require("../../../../shared/presentation/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../../shared/presentation/guards/roles.guard");
const roles_decorator_1 = require("../../../../shared/presentation/decorators/roles.decorator");
let AdminDestinationsController = class AdminDestinationsController {
    destinationsService;
    constructor(destinationsService) {
        this.destinationsService = destinationsService;
    }
    async listPickupLocations() {
        return this.destinationsService.listPickupLocations(false);
    }
    async createPickupLocation(dto) {
        return this.destinationsService.createPickupLocation(dto);
    }
    async updatePickupLocation(id, dto) {
        return this.destinationsService.updatePickupLocation(id, dto);
    }
    async listShalomAgencies() {
        return this.destinationsService.listShalomAgencies(false);
    }
    async createShalomAgency(dto) {
        return this.destinationsService.createShalomAgency(dto);
    }
    async updateShalomAgency(id, dto) {
        return this.destinationsService.updateShalomAgency(id, dto);
    }
};
exports.AdminDestinationsController = AdminDestinationsController;
__decorate([
    (0, common_1.Get)('pickup-locations'),
    (0, swagger_1.ApiOperation)({ summary: 'List all pickup locations (Admin)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminDestinationsController.prototype, "listPickupLocations", null);
__decorate([
    (0, common_1.Post)('pickup-locations'),
    (0, swagger_1.ApiOperation)({ summary: 'Create new pickup location (Admin)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [destinations_dto_1.CreatePickupLocationDto]),
    __metadata("design:returntype", Promise)
], AdminDestinationsController.prototype, "createPickupLocation", null);
__decorate([
    (0, common_1.Patch)('pickup-locations/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update pickup location (Admin)' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, destinations_dto_1.UpdatePickupLocationDto]),
    __metadata("design:returntype", Promise)
], AdminDestinationsController.prototype, "updatePickupLocation", null);
__decorate([
    (0, common_1.Get)('shalom-agencies'),
    (0, swagger_1.ApiOperation)({ summary: 'List all Shalom agencies (Admin)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminDestinationsController.prototype, "listShalomAgencies", null);
__decorate([
    (0, common_1.Post)('shalom-agencies'),
    (0, swagger_1.ApiOperation)({ summary: 'Create Shalom agency (Admin)' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [destinations_dto_1.CreateShalomAgencyDto]),
    __metadata("design:returntype", Promise)
], AdminDestinationsController.prototype, "createShalomAgency", null);
__decorate([
    (0, common_1.Patch)('shalom-agencies/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update Shalom agency (Admin)' }),
    __param(0, (0, common_1.Param)('id', parse_bigint_pipe_1.ParseBigIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [BigInt, destinations_dto_1.UpdateShalomAgencyDto]),
    __metadata("design:returntype", Promise)
], AdminDestinationsController.prototype, "updateShalomAgency", null);
exports.AdminDestinationsController = AdminDestinationsController = __decorate([
    (0, swagger_1.ApiTags)('Destinations (Admin)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(roles_decorator_1.AdminRole.ADMIN),
    (0, common_1.Controller)('admin/destinations'),
    __metadata("design:paramtypes", [destinations_service_1.DestinationsService])
], AdminDestinationsController);
//# sourceMappingURL=admin-destinations.controller.js.map