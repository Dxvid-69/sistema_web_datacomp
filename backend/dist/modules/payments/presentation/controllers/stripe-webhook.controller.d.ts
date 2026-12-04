import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaymentsService } from '../../application/services/payments.service';
export declare class StripeWebhookController {
    private readonly configService;
    private readonly prisma;
    private readonly paymentsService;
    private readonly logger;
    private readonly stripe;
    private readonly webhookSecret;
    constructor(configService: ConfigService, prisma: PrismaService, paymentsService: PaymentsService);
    handleWebhook(req: Request & {
        rawBody?: Buffer;
    }, signature?: string): Promise<{
        received: boolean;
    }>;
}
