import { Module } from '@nestjs/common';
import { BillingService } from './application/services/billing.service';
import { BillingController } from './presentation/controllers/billing.controller';

@Module({
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
