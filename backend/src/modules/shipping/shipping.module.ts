import { Module } from '@nestjs/common';
import { DestinationsService } from './application/services/destinations.service';
import { ShippingService } from './application/services/shipping.service';
import { DestinationsController } from './presentation/controllers/destinations.controller';
import { AdminDestinationsController } from './presentation/controllers/admin-destinations.controller';
import { ShippingController } from './presentation/controllers/shipping.controller';

@Module({
  controllers: [
    DestinationsController,
    AdminDestinationsController,
    ShippingController,
  ],
  providers: [DestinationsService, ShippingService],
  exports: [ShippingService, DestinationsService],
})
export class ShippingModule {}
