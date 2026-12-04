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
exports.DestinationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const destinations_service_1 = require("../../application/services/destinations.service");
const public_decorator_1 = require("../../../../shared/presentation/decorators/public.decorator");
let DestinationsController = class DestinationsController {
    destinationsService;
    constructor(destinationsService) {
        this.destinationsService = destinationsService;
    }
    async listPickupLocations() {
        return this.destinationsService.listPickupLocations(true);
    }
    async listShalomAgencies() {
        return this.destinationsService.listShalomAgencies(true);
    }
};
exports.DestinationsController = DestinationsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('pickup-locations'),
    (0, swagger_1.ApiOperation)({ summary: 'List active store pickup locations' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DestinationsController.prototype, "listPickupLocations", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('shalom-agencies'),
    (0, swagger_1.ApiOperation)({ summary: 'List active Shalom national agencies' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DestinationsController.prototype, "listShalomAgencies", null);
exports.DestinationsController = DestinationsController = __decorate([
    (0, swagger_1.ApiTags)('Destinations (Public)'),
    (0, common_1.Controller)('destinations'),
    __metadata("design:paramtypes", [destinations_service_1.DestinationsService])
], DestinationsController);
//# sourceMappingURL=destinations.controller.js.map