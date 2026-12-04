import {
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { Request } from 'express';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { StripeWebhookProcessor } from '../../application/webhooks/abstract-webhook.processor';

@Controller('webhooks/stripe')
export class StripeWebhookController {
  constructor(private readonly webhookProcessor: StripeWebhookProcessor) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async handleWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') signature?: string,
  ) {
    const payload = req.rawBody || (req.body as any);
    return this.webhookProcessor.process(payload, signature);
  }
}
