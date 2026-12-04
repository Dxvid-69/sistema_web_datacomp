import { Module } from '@nestjs/common';
import { PAYMENT_GATEWAY_PORT } from './application/ports/payment-gateway.port';
import { StripePaymentAdapter } from './infrastructure/stripe/stripe-payment.adapter';
import { PaymentsService } from './application/services/payments.service';
import { ReservationExpirationJob } from './application/jobs/reservation-expiration.job';
import { StripeWebhookController } from './presentation/controllers/stripe-webhook.controller';
import { StripePublicController } from './presentation/controllers/stripe-public.controller';
import { PaymentsController } from './presentation/controllers/payments.controller';
import { InventoryModule } from '../inventory/inventory.module';
import {
  PaymentProviderRegistry,
  StripePaymentProviderFactory,
} from './domain/factories/payment-provider.factory';
import { StripeWebhookProcessor } from './application/webhooks/abstract-webhook.processor';

@Module({
  imports: [InventoryModule],
  controllers: [StripeWebhookController, StripePublicController, PaymentsController],
  providers: [
    PaymentsService,
    ReservationExpirationJob,
    StripePaymentProviderFactory,
    PaymentProviderRegistry,
    StripeWebhookProcessor,
    {
      provide: PAYMENT_GATEWAY_PORT,
      useClass: StripePaymentAdapter,
    },
  ],
  exports: [PAYMENT_GATEWAY_PORT, PaymentsService, PaymentProviderRegistry],
})
export class PaymentsModule {}
