import { Module } from '@nestjs/common';
import { CheckoutController } from './presentation/controllers/checkout.controller';
import { OrdersController } from './presentation/controllers/orders.controller';
import { AdminOrdersController } from './presentation/controllers/admin-orders.controller';
import { CheckoutService } from './application/services/checkout.service';
import { OrdersService } from './application/services/orders.service';
import {
  DeliveryStrategyResolver,
  PickupStoreDeliveryStrategy,
  ShalomAgencyDeliveryStrategy,
} from './domain/strategies/delivery.strategy';
import { CheckoutValidationChain } from './domain/validators/checkout-validation.chain';
import { InventoryModule } from '../inventory/inventory.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [InventoryModule, PaymentsModule],
  controllers: [CheckoutController, OrdersController, AdminOrdersController],
  providers: [
    CheckoutService,
    OrdersService,
    PickupStoreDeliveryStrategy,
    ShalomAgencyDeliveryStrategy,
    DeliveryStrategyResolver,
    CheckoutValidationChain,
  ],
  exports: [OrdersService, CheckoutService],
})
export class OrdersModule {}
