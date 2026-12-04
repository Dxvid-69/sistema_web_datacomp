"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShippingModule = void 0;
const common_1 = require("@nestjs/common");
const destinations_service_1 = require("./application/services/destinations.service");
const shipping_service_1 = require("./application/services/shipping.service");
const destinations_controller_1 = require("./presentation/controllers/destinations.controller");
const admin_destinations_controller_1 = require("./presentation/controllers/admin-destinations.controller");
const shipping_controller_1 = require("./presentation/controllers/shipping.controller");
let ShippingModule = class ShippingModule {
};
exports.ShippingModule = ShippingModule;
exports.ShippingModule = ShippingModule = __decorate([
    (0, common_1.Module)({
        controllers: [
            destinations_controller_1.DestinationsController,
            admin_destinations_controller_1.AdminDestinationsController,
            shipping_controller_1.ShippingController,
        ],
        providers: [destinations_service_1.DestinationsService, shipping_service_1.ShippingService],
        exports: [shipping_service_1.ShippingService, destinations_service_1.DestinationsService],
    })
], ShippingModule);
//# sourceMappingURL=shipping.module.js.map