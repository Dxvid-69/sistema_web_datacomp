import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaymentProviderRegistry } from '../../domain/factories/payment-provider.factory';
import { PaymentsService } from '../services/payments.service';

/**
 * Patrón GoF: Template Method.
 * Define el esqueleto invariante del procesamiento idempotente de webhooks de pago:
 * 1. Verificar firma criptográfica y deserializar evento
 * 2. Extraer ID y tipo del evento
 * 3. Verificar idempotencia y registrar evento en `pago_eventos`
 * 4. Despachar el evento al dominio (paso abstracto)
 * 5. Marcar evento como procesado o registrar error
 */
export abstract class AbstractWebhookProcessor<TEvent> {
  protected readonly logger: Logger;

  constructor(
    protected readonly prisma: PrismaService,
    loggerContext: string,
  ) {
    this.logger = new Logger(loggerContext);
  }

  async process(
    payload: Buffer | string | Record<string, unknown>,
    signature?: string,
  ): Promise<{ received: true }> {
    if (!signature) {
      throw new BadRequestException('Missing webhook signature header');
    }

    let event: TEvent;
    try {
      event = this.verifySignature(payload, signature);
    } catch (err: any) {
      this.logger.error(`Webhook signature verification failed: ${err.message}`);
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    const eventId = this.parseEventId(event);
    const eventType = this.parseEventType(event);

    const existingEvent = await this.prisma.paymentEvent.findUnique({
      where: { providerEventId: eventId },
    });

    if (existingEvent && existingEvent.processed) {
      this.logger.log(`Event ${eventId} already processed. Acknowledging with 200 OK.`);
      return { received: true };
    }

    if (!existingEvent) {
      await this.prisma.paymentEvent.create({
        data: {
          providerEventId: eventId,
          eventType,
          content: event as any,
          processed: false,
        },
      });
    }

    try {
      await this.dispatchBusinessEvent(event);

      await this.prisma.paymentEvent.update({
        where: { providerEventId: eventId },
        data: {
          processed: true,
          processedAt: new Date(),
        },
      });
    } catch (err: any) {
      this.logger.error(`Error processing webhook event ${eventId}: ${err.message}`, err.stack);
      await this.prisma.paymentEvent.update({
        where: { providerEventId: eventId },
        data: {
          errorMessage: err.message,
        },
      });
      throw err;
    }

    return { received: true };
  }

  protected abstract verifySignature(
    payload: Buffer | string | Record<string, unknown>,
    signature: string,
  ): TEvent;

  protected abstract parseEventId(event: TEvent): string;

  protected abstract parseEventType(event: TEvent): string;

  protected abstract dispatchBusinessEvent(event: TEvent): Promise<void>;
}

@Injectable()
export class StripeWebhookProcessor extends AbstractWebhookProcessor<Stripe.Event> {
  constructor(
    prisma: PrismaService,
    private readonly providerRegistry: PaymentProviderRegistry,
    private readonly paymentsService: PaymentsService,
  ) {
    super(prisma, StripeWebhookProcessor.name);
  }

  protected verifySignature(
    payload: Buffer | string | Record<string, unknown>,
    signature: string,
  ): Stripe.Event {
    const verifier = this.providerRegistry.getFactory<Stripe.Event>('stripe').createWebhookVerifier();
    return verifier.verifyAndParse(payload, signature);
  }

  protected parseEventId(event: Stripe.Event): string {
    return event.id;
  }

  protected parseEventType(event: Stripe.Event): string {
    return event.type;
  }

  protected async dispatchBusinessEvent(event: Stripe.Event): Promise<void> {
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
  }
}
