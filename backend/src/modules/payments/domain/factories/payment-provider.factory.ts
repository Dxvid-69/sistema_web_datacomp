import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import {
  CheckoutSessionResult,
  CreateCheckoutSessionCommand,
  CreatePaymentIntentCommand,
  PAYMENT_GATEWAY_PORT,
  PaymentGatewayPort,
  PaymentIntentResult,
  RetrievedCheckoutSession,
} from '../../application/ports/payment-gateway.port';
import { BusinessRuleViolationException } from '../../../../shared/domain/exceptions/domain.exception';

export interface PaymentChargeClient {
  createChargeIntent(request: CreatePaymentIntentCommand): Promise<PaymentIntentResult>;
  createCheckoutSession(request: CreateCheckoutSessionCommand): Promise<CheckoutSessionResult>;
  retrieveCheckoutSession(sessionId: string): Promise<RetrievedCheckoutSession>;
}

export interface PaymentWebhookVerifier<TEvent = unknown> {
  verifyAndParse(payload: Buffer | string | Record<string, unknown>, signature: string): TEvent;
}

export interface PaymentRefundClient {
  cancelPendingIntent(intentId: string): Promise<void>;
  createRefund(intentId: string, amountInMinorUnits: number, reason?: string): Promise<string>;
}

/**
 * Patrón GoF: Abstract Factory.
 * Define una familia coherente de colaboradores por pasarela de pago
 * (cliente de cobro, verificador de webhooks y cliente de cancelación/reembolso).
 */
export interface PaymentProviderFactory<TEvent = unknown> {
  readonly providerCode: string;
  createChargeClient(): PaymentChargeClient;
  createWebhookVerifier(): PaymentWebhookVerifier<TEvent>;
  createRefundClient(): PaymentRefundClient;
}

@Injectable()
export class StripePaymentProviderFactory implements PaymentProviderFactory<Stripe.Event> {
  readonly providerCode = 'stripe';
  private readonly stripe: Stripe;
  private readonly webhookSecret: string;

  constructor(
    @Inject(PAYMENT_GATEWAY_PORT)
    private readonly gateway: PaymentGatewayPort,
    private readonly configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('stripe.secretKey') || 'sk_test_placeholder';
    this.webhookSecret = this.configService.get<string>('stripe.webhookSecret') || '';
    this.stripe = new Stripe(apiKey, {
      apiVersion: '2025-02-24.acacia' as any,
    });
  }

  createChargeClient(): PaymentChargeClient {
    return {
      createChargeIntent: (req) => this.gateway.createIntent(req),
      createCheckoutSession: (req) => this.gateway.createCheckoutSession(req),
      retrieveCheckoutSession: (sessionId) => this.gateway.retrieveCheckoutSession(sessionId),
    };
  }

  createWebhookVerifier(): PaymentWebhookVerifier<Stripe.Event> {
    return {
      verifyAndParse: (payload, signature) => {
        if (
          this.webhookSecret &&
          this.webhookSecret !==
            'whsec_0000000000000000000000000000000000000000000000000000000000000000'
        ) {
          return this.stripe.webhooks.constructEvent(
            payload as string | Buffer,
            signature,
            this.webhookSecret,
          );
        }
        if (Buffer.isBuffer(payload)) {
          return JSON.parse(payload.toString('utf8')) as Stripe.Event;
        }
        if (typeof payload === 'string') {
          return JSON.parse(payload) as Stripe.Event;
        }
        return payload as unknown as Stripe.Event;
      },
    };
  }

  createRefundClient(): PaymentRefundClient {
    return {
      cancelPendingIntent: (intentId) => this.gateway.cancelIntent(intentId),
      createRefund: (intentId, amount, reason) =>
        this.gateway.createRefund(intentId, amount, reason),
    };
  }
}

/**
 * Registro central de fábricas de pasarelas de pago.
 * Permite agregar Culqi, Niubiz o MercadoPago registrando una nueva Abstract Factory
 * sin modificar los servicios de aplicación.
 */
@Injectable()
export class PaymentProviderRegistry {
  private readonly factories = new Map<string, PaymentProviderFactory<any>>();

  constructor(stripeFactory: StripePaymentProviderFactory) {
    this.register(stripeFactory);
  }

  register(factory: PaymentProviderFactory<any>): void {
    this.factories.set(factory.providerCode.toLowerCase(), factory);
  }

  getFactory<TEvent = unknown>(providerCode: string): PaymentProviderFactory<TEvent> {
    const factory = this.factories.get(providerCode.toLowerCase());
    if (!factory) {
      throw new BusinessRuleViolationException(
        `Pasarela de pago no soportada: "${providerCode}".`,
      );
    }
    return factory as PaymentProviderFactory<TEvent>;
  }
}
