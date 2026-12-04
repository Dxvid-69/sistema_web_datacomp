import { Module } from '@nestjs/common';
import { InventoryService } from './application/services/inventory.service';
import { InventoryController } from './presentation/controllers/inventory.controller';
import { STOCK_RESERVATION_PORT } from './application/ports/outbound/stock-reservation.port';
import { PrismaStockReservationAdapter } from './infrastructure/prisma-stock-reservation.adapter';

@Module({
  controllers: [InventoryController],
  providers: [
    InventoryService,
    {
      provide: STOCK_RESERVATION_PORT,
      useClass: PrismaStockReservationAdapter,
    },
  ],
  exports: [InventoryService, STOCK_RESERVATION_PORT],
})
export class InventoryModule {}
