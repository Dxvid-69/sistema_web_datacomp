import { Module } from '@nestjs/common';
import { BillingService } from './application/services/billing.service';
import { BillingController } from './presentation/controllers/billing.controller';
import { ReceiptIssuerFactory } from './domain/factories/receipt-issuer.factory';
import { AuditModule } from '../audit/audit.module';
import { BillingOrderListener } from './application/listeners/billing-order.listener';

@Module({
  imports: [AuditModule],
  controllers: [BillingController],
  providers: [BillingService, ReceiptIssuerFactory, BillingOrderListener],
  exports: [BillingService, ReceiptIssuerFactory],
})
export class BillingModule {}
