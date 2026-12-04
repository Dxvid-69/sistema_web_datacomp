import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { PaymentsService } from '../../application/services/payments.service';

@ApiTags('Payments (Stripe)')
@Public()
@Controller('payments/stripe')
export class StripePublicController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('status')
  @ApiOperation({ summary: 'Verifica conectividad y estado operativo de la pasarela Stripe' })
  async getStripeStatus() {
    return this.paymentsService.checkStripeStatus();
  }

  @Post('confirm-session')
  @ApiOperation({ summary: 'Confirma y concilia un pago al retornar desde Stripe Checkout' })
  async confirmStripeSession(@Body() body: { sessionId: string; orderId?: string }) {
    return this.paymentsService.confirmCheckoutSession(body.sessionId, body.orderId);
  }
}
