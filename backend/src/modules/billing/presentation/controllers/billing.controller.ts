import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BillingService } from '../../application/services/billing.service';
import {
  IssueReceiptRequestDto,
  ReceiptResponseDto,
  VoidReceiptRequestDto,
} from '../dto/billing.dto';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';

@ApiTags('Billing & Receipts (Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.VENTAS)
@Controller('admin/billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('receipts')
  @ApiOperation({ summary: 'List all issued and voided receipts' })
  async listReceipts(): Promise<ReceiptResponseDto[]> {
    return this.billingService.listReceipts();
  }

  @Get('series')
  @ApiOperation({ summary: 'List all receipt series' })
  async listSeries() {
    return this.billingService.listSeries();
  }

  @Post('series')
  @ApiOperation({ summary: 'Create receipt series' })
  async createSeries(@Body() dto: { type: string; series: string; nextNumber?: number }) {
    return this.billingService.createSeries(dto);
  }

  @Patch('series/:id')
  @ApiOperation({ summary: 'Update receipt series' })
  async updateSeries(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: { active?: boolean; nextNumber?: number },
  ) {
    return this.billingService.updateSeries(id, dto);
  }

  @Post('receipts')
  @ApiOperation({ summary: 'Issue internal receipt (Boleta / Factura) with atomic number assignment' })
  async issueReceipt(
    @Body() dto: IssueReceiptRequestDto,
  ): Promise<ReceiptResponseDto> {
    return this.billingService.issueReceipt(dto);
  }

  @Post('receipts/:id/void')
  @ApiOperation({ summary: 'Void an issued receipt with required reason' })
  async voidReceipt(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: VoidReceiptRequestDto,
  ): Promise<ReceiptResponseDto> {
    return this.billingService.voidReceipt(id, dto);
  }

  @Get('receipts/:id')
  @ApiOperation({ summary: 'Get receipt details by ID' })
  async getReceipt(
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<ReceiptResponseDto> {
    return this.billingService.getReceiptById(id);
  }

  @Get('orders/:orderId/receipts')
  @ApiOperation({ summary: 'List all receipts associated with an order' })
  async getReceiptsByOrder(
    @Param('orderId', ParseBigIntPipe) orderId: bigint,
  ): Promise<ReceiptResponseDto[]> {
    return this.billingService.getReceiptsByOrder(orderId);
  }
}
