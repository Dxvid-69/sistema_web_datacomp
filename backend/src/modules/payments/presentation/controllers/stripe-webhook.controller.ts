import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { Request } from 'express';
import Stripe from 'stripe';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { PaymentsService } from '../../application/services/payments.service';

@Controller('webhooks/stripe')
export class StripeWebhookController {
  private readonly logger = new Logger(StripeWebhookController.name);
  private readonly stripe: Stripe;
  private readonly webhookSecret: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
  ) {
    const apiKey = this.configService.get<string>('stripe.secretKey') || 'sk_test_placeholder';
    this.webhookSecret = this.configService.get<string>('stripe.webhookSecret') || '';
    this.stripe = new Stripe(apiKey, {
      apiVersion: '2025-02-24.acacia' as any,
    });
  }

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async handleWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') signature?: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }

    const payload = req.rawBody || (req.body as any);
    let event: Stripe.Event;

    try {
      if (this.webhookSecret && this.webhookSecret !== 'whsec_0000000000000000000000000000000000000000000000000000000000000000') {
        event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
      } else {
        // Development fallback when mock webhook secret is used
        event = Buffer.isBuffer(payload)
          ? JSON.parse(payload.toString('utf8'))
          : typeof payload === 'string'
            ? JSON.parse(payload)
            : payload;
      }
    } catch (err: any) {
      this.logger.error(`Webhook signature verification failed: ${err.message}`);
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    // Persist event idempotently in pago_eventos
    const existingEvent = await this.prisma.paymentEvent.findUnique({
      where: { providerEventId: event.id },
    });

    if (existingEvent && existingEvent.processed) {
      this.logger.log(`Event ${event.id} already processed. Acknowledging with 200 OK.`);
      return { received: true };
    }

    if (!existingEvent) {
      await this.prisma.paymentEvent.create({
        data: {
          providerEventId: event.id,
          eventType: event.type,
          content: event as any,
          processed: false,
        },
      });
    }

    try {
      switch (event.type) {
        case 'payment_intent.succeeded': {
          const pi = event.data.object as Stripe.PaymentIntent;
          const charge = pi.latest_charge as Stripe.Charge | undefined;
          const paymentMethod = charge?.payment_method_details?.card;

          await this.paymentsService.reconcilePayment(
            pi.id,
            pi.amount_received,
            typeof charge === 'string' ? charge : charge?.id,
            paymentMethod?.brand ?? undefined,
            paymentMethod?.last4 ?? undefined,
          );
          break;
        }
        case 'payment_intent.payment_failed': {
          const pi = event.data.object as Stripe.PaymentIntent;
          await this.paymentsService.handlePaymentFailed(
            pi.id,
            pi.last_payment_error?.code,
            pi.last_payment_error?.message,
          );
          break;
        }
        case 'payment_intent.canceled': {
          const pi = event.data.object as Stripe.PaymentIntent;
          await this.paymentsService.handlePaymentCanceled(pi.id);
          break;
        }
        default:
          this.logger.log(`Unhandled stripe event type: ${event.type}`);
      }

      await this.prisma.paymentEvent.update({
        where: { providerEventId: event.id },
        data: {
          processed: true,
          processedAt: new Date(),
        },
      });
    } catch (err: any) {
      this.logger.error(`Error processing webhook event ${event.id}: ${err.message}`, err.stack);
      await this.prisma.paymentEvent.update({
        where: { providerEventId: event.id },
        data: {
          errorMessage: err.message,
        },
      });
      throw err;
    }

    return { received: true };
  }
}
