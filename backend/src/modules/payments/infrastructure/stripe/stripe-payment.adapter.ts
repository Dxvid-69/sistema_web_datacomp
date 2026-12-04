import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import {
  CheckoutSessionResult,
  CreateCheckoutSessionCommand,
  CreatePaymentIntentCommand,
  PaymentGatewayPort,
  PaymentIntentResult,
  RetrievedCheckoutSession,
  StripeStatusResult,
} from '../../application/ports/payment-gateway.port';

@Injectable()
export class StripePaymentAdapter implements PaymentGatewayPort {
  private readonly stripe: Stripe;
  private readonly apiKey: string;
  private readonly logger = new Logger(StripePaymentAdapter.name);

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('stripe.secretKey') || '';
    this.stripe = new Stripe(this.apiKey || 'sk_test_placeholder', {
      apiVersion: '2025-02-24.acacia' as any,
    });
  }

  async checkConnectivity(): Promise<StripeStatusResult> {
    if (!this.apiKey || this.apiKey.includes('placeholder') || !this.apiKey.startsWith('sk_')) {
      return {
        connected: false,
        mode: 'unconfigured',
        currency: 'PEN',
        message: 'La pasarela de pago Stripe no está configurada correctamente en el servidor.',
      };
    }

    try {
      const balance = await this.stripe.balance.retrieve();
      return {
        connected: true,
        mode: balance.livemode ? 'live' : 'test',
        currency: 'PEN',
        message: 'Pasarela de pago Stripe conectada y operativa.',
      };
    } catch (err: any) {
      this.logger.error(`Stripe connectivity check failed: ${err.message}`);
      return {
        connected: false,
        mode: 'unconfigured',
        currency: 'PEN',
        message: `Error de conexión con la pasarela de pago Stripe: ${err.message}`,
      };
    }
  }

  async createIntent(command: CreatePaymentIntentCommand): Promise<PaymentIntentResult> {
    try {
      const intent = await this.stripe.paymentIntents.create(
        {
          amount: command.amountInMinorUnits,
          currency: command.currency.toLowerCase(),
          payment_method_types: ['card'] as any,
          metadata: {
            orderId: command.orderId,
            orderNumber: command.orderNumber,
          },
        } as any,
        {
          idempotencyKey: command.idempotencyKey,
        },
      );

      return {
        paymentIntentId: intent.id,
        clientSecret: intent.client_secret || '',
        status: intent.status,
        livemode: intent.livemode,
      };
    } catch (err: any) {
      this.logger.error(`Stripe createIntent failed for order ${command.orderId}: ${err.message}`, err.stack);
      throw err;
    }
  }

  async createCheckoutSession(command: CreateCheckoutSessionCommand): Promise<CheckoutSessionResult> {
    try {
      const session = await this.stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: command.customerEmail,
        client_reference_id: command.orderNumber,
        line_items: [
          {
            price_data: {
              currency: command.currency.toLowerCase(),
              product_data: {
                name: `Pedido DataComp ${command.orderNumber}`,
                description: command.items
                  .map((i) => `${i.quantity}x ${i.name.slice(0, 60)}`)
                  .join(', ')
                  .slice(0, 250),
              },
              unit_amount: command.amountInMinorUnits,
            },
            quantity: 1,
          },
        ],
        metadata: {
          orderId: command.orderId,
          orderNumber: command.orderNumber,
        },
        success_url: command.successUrl,
        cancel_url: command.cancelUrl,
      });

      if (!session.url) {
        throw new Error('Stripe no devolvió una URL de pago válida.');
      }

      return {
        sessionId: session.id,
        checkoutUrl: session.url,
        paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : undefined,
        livemode: session.livemode,
      };
    } catch (err: any) {
      this.logger.error(`Stripe createCheckoutSession failed for order ${command.orderId}: ${err.message}`, err.stack);
      throw err;
    }
  }

  async retrieveCheckoutSession(sessionId: string): Promise<RetrievedCheckoutSession> {
    const session = await this.stripe.checkout.sessions.retrieve(sessionId);
    return {
      sessionId: session.id,
      paymentStatus: session.payment_status,
      status: session.status || 'unknown',
      paymentIntentId: typeof session.payment_intent === 'string' ? session.payment_intent : undefined,
      amountTotal: session.amount_total ?? 0,
      currency: (session.currency || 'pen').toUpperCase(),
      orderId: session.metadata?.orderId,
    };
  }

  async cancelIntent(paymentIntentId: string): Promise<void> {
    try {
      await this.stripe.paymentIntents.cancel(paymentIntentId);
    } catch (err: any) {
      this.logger.warn(`Stripe cancelIntent failed for ${paymentIntentId}: ${err.message}`);
    }
  }

  async createRefund(paymentIntentId: string, amountInMinorUnits: number, reason?: string): Promise<string> {
    const refund = await this.stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amountInMinorUnits,
      reason: 'requested_by_customer',
    });
    return refund.id;
  }
}
