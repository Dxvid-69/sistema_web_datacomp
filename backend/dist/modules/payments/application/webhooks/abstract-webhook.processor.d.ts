import { Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaymentProviderRegistry } from '../../domain/factories/payment-provider.factory';
import { PaymentsService } from '../services/payments.service';
export declare abstract class AbstractWebhookProcessor<TEvent> {
    protected readonly prisma: PrismaService;
    protected readonly logger: Logger;
    constructor(prisma: PrismaService, loggerContext: string);
    process(payload: Buffer | string | Record<string, unknown>, signature?: string): Promise<{
        received: true;
    }>;
    protected abstract verifySignature(payload: Buffer | string | Record<string, unknown>, signature: string): TEvent;
    protected abstract parseEventId(event: TEvent): string;
    protected abstract parseEventType(event: TEvent): string;
    protected abstract dispatchBusinessEvent(event: TEvent): Promise<void>;
}
export declare class StripeWebhookProcessor extends AbstractWebhookProcessor<Stripe.Event> {
    private readonly providerRegistry;
    private readonly paymentsService;
    constructor(prisma: PrismaService, providerRegistry: PaymentProviderRegistry, paymentsService: PaymentsService);
    protected verifySignature(payload: Buffer | string | Record<string, unknown>, signature: string): Stripe.Event;
    protected parseEventId(event: Stripe.Event): string;
    protected parseEventType(event: Stripe.Event): string;
    protected dispatchBusinessEvent(event: Stripe.Event): Promise<void>;
}
