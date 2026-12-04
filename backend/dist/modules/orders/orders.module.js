"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersModule = void 0;
const common_1 = require("@nestjs/common");
const checkout_controller_1 = require("./presentation/controllers/checkout.controller");
const orders_controller_1 = require("./presentation/controllers/orders.controller");
const admin_orders_controller_1 = require("./presentation/controllers/admin-orders.controller");
const checkout_service_1 = require("./application/services/checkout.service");
const orders_service_1 = require("./application/services/orders.service");
const delivery_strategy_1 = require("./domain/strategies/delivery.strategy");
const checkout_validation_chain_1 = require("./domain/validators/checkout-validation.chain");
const inventory_module_1 = require("../inventory/inventory.module");
const payments_module_1 = require("../payments/payments.module");
let OrdersModule = class OrdersModule {
};
exports.OrdersModule = OrdersModule;
exports.OrdersModule = OrdersModule = __decorate([
    (0, common_1.Module)({
        imports: [inventory_module_1.InventoryModule, payments_module_1.PaymentsModule],
        controllers: [checkout_controller_1.CheckoutController, orders_controller_1.OrdersController, admin_orders_controller_1.AdminOrdersController],
        providers: [
            checkout_service_1.CheckoutService,
            orders_service_1.OrdersService,
            delivery_strategy_1.PickupStoreDeliveryStrategy,
            delivery_strategy_1.ShalomAgencyDeliveryStrategy,
            delivery_strategy_1.DeliveryStrategyResolver,
            checkout_validation_chain_1.CheckoutValidationChain,
        ],
        exports: [orders_service_1.OrdersService, checkout_service_1.CheckoutService],
    })
], OrdersModule);
//# sourceMappingURL=orders.module.js.map