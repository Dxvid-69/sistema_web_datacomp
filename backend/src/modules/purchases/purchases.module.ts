import { Module } from '@nestjs/common';
import { PurchasesService } from './application/services/purchases.service';
import { PurchasesController } from './presentation/controllers/purchases.controller';

@Module({
  controllers: [PurchasesController],
  providers: [PurchasesService],
  exports: [PurchasesService],
})
export class PurchasesModule {}
