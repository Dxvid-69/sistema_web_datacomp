"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryModule = void 0;
const common_1 = require("@nestjs/common");
const inventory_service_1 = require("./application/services/inventory.service");
const inventory_controller_1 = require("./presentation/controllers/inventory.controller");
const stock_reservation_port_1 = require("./application/ports/outbound/stock-reservation.port");
const prisma_stock_reservation_adapter_1 = require("./infrastructure/prisma-stock-reservation.adapter");
const inventory_movement_iterator_1 = require("./domain/iterators/inventory-movement.iterator");
let InventoryModule = class InventoryModule {
};
exports.InventoryModule = InventoryModule;
exports.InventoryModule = InventoryModule = __decorate([
    (0, common_1.Module)({
        controllers: [inventory_controller_1.InventoryController],
        providers: [
            inventory_service_1.InventoryService,
            inventory_movement_iterator_1.InventoryMovementIterator,
            {
                provide: stock_reservation_port_1.STOCK_RESERVATION_PORT,
                useClass: prisma_stock_reservation_adapter_1.PrismaStockReservationAdapter,
            },
        ],
        exports: [inventory_service_1.InventoryService, inventory_movement_iterator_1.InventoryMovementIterator, stock_reservation_port_1.STOCK_RESERVATION_PORT],
    })
], InventoryModule);
//# sourceMappingURL=inventory.module.js.map