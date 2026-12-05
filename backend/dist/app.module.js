"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const schedule_1 = require("@nestjs/schedule");
const throttler_1 = require("@nestjs/throttler");
const app_config_1 = __importDefault(require("./config/app.config"));
const database_config_1 = __importDefault(require("./config/database.config"));
const jwt_config_1 = __importDefault(require("./config/jwt.config"));
const stripe_config_1 = __importDefault(require("./config/stripe.config"));
const env_validation_1 = require("./config/env.validation");
const prisma_module_1 = require("./infrastructure/database/prisma.module");
const domain_events_module_1 = require("./shared/application/events/domain-events.module");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const customers_module_1 = require("./modules/customers/customers.module");
const catalog_module_1 = require("./modules/catalog/catalog.module");
const settings_module_1 = require("./modules/settings/settings.module");
const suppliers_module_1 = require("./modules/suppliers/suppliers.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
const purchases_module_1 = require("./modules/purchases/purchases.module");
const promotions_module_1 = require("./modules/promotions/promotions.module");
const carts_module_1 = require("./modules/carts/carts.module");
const payments_module_1 = require("./modules/payments/payments.module");
const orders_module_1 = require("./modules/orders/orders.module");
const shipping_module_1 = require("./modules/shipping/shipping.module");
const billing_module_1 = require("./modules/billing/billing.module");
const reviews_module_1 = require("./modules/reviews/reviews.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const audit_module_1 = require("./modules/audit/audit.module");
const operations_module_1 = require("./modules/operations/operations.module");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const audit_context_interceptor_1 = require("./shared/presentation/interceptors/audit-context.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [app_config_1.default, database_config_1.default, jwt_config_1.default, stripe_config_1.default],
                validate: env_validation_1.validateEnvironment,
            }),
            schedule_1.ScheduleModule.forRoot(),
            throttler_1.ThrottlerModule.forRoot([
                {
                    ttl: 60000,
                    limit: 120,
                },
            ]),
            prisma_module_1.PrismaModule,
            domain_events_module_1.DomainEventsModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            customers_module_1.CustomersModule,
            catalog_module_1.CatalogModule,
            settings_module_1.SettingsModule,
            suppliers_module_1.SuppliersModule,
            inventory_module_1.InventoryModule,
            purchases_module_1.PurchasesModule,
            promotions_module_1.PromotionsModule,
            carts_module_1.CartsModule,
            payments_module_1.PaymentsModule,
            orders_module_1.OrdersModule,
            shipping_module_1.ShippingModule,
            billing_module_1.BillingModule,
            reviews_module_1.ReviewsModule,
            notifications_module_1.NotificationsModule,
            audit_module_1.AuditModule,
            operations_module_1.OperationsModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: audit_context_interceptor_1.AuditContextInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map