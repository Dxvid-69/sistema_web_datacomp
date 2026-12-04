import { Request } from 'express';
import { StripeWebhookProcessor } from '../../application/webhooks/abstract-webhook.processor';
export declare class StripeWebhookController {
    private readonly webhookProcessor;
    constructor(webhookProcessor: StripeWebhookProcessor);
    handleWebhook(req: Request & {
        rawBody?: Buffer;
    }, signature?: string): Promise<{
        received: true;
    }>;
}
