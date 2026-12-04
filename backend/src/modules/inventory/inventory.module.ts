import { Module } from '@nestjs/common';
import { InventoryService } from './application/services/inventory.service';
import { InventoryController } from './presentation/controllers/inventory.controller';
import { STOCK_RESERVATION_PORT } from './application/ports/outbound/stock-reservation.port';
import { PrismaStockReservationAdapter } from './infrastructure/prisma-stock-reservation.adapter';
import { InventoryMovementIterator } from './domain/iterators/inventory-movement.iterator';

@Module({
  controllers: [InventoryController],
  providers: [
    InventoryService,
    InventoryMovementIterator,
    {
      provide: STOCK_RESERVATION_PORT,
      useClass: PrismaStockReservationAdapter,
    },
  ],
  exports: [InventoryService, InventoryMovementIterator, STOCK_RESERVATION_PORT],
})
export class InventoryModule {}
