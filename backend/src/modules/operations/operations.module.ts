import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { OperationsService } from './application/services/operations.service';
import { OperationsController } from './presentation/operations.controller';

@Module({
  imports: [InventoryModule, NotificationsModule],
  controllers: [OperationsController],
  providers: [OperationsService],
  exports: [OperationsService],
})
export class OperationsModule {}
