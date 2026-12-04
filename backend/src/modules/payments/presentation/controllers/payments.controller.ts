import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaymentsService } from '../../application/services/payments.service';
import { PaymentResponseDto, RefundRequestDto } from '../dto/payments.dto';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';

@ApiTags('Payments (Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.VENTAS)
@Controller('admin/payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get()
  @ApiOperation({ summary: 'List all payment transactions' })
  async listPayments() {
    return this.paymentsService.listPayments();
  }

  @Get('events')
  @ApiOperation({ summary: 'List all payment webhook events' })
  async listPaymentEvents() {
    return this.paymentsService.listPaymentEvents();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment record details by ID' })
  async getPayment(
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.getPayment(id);
  }

  @Post(':id/refund')
  @ApiOperation({ summary: 'Request refund for a paid transaction via Stripe' })
  async refundPayment(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: RefundRequestDto,
  ): Promise<{ message: string }> {
    await this.paymentsService.requestRefund(id, dto.amount, dto.reason);
    return { message: 'Refund successfully initiated' };
  }
}
