import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ShippingService } from '../../application/services/shipping.service';
import {
  ConfirmDeliveryRequestDto,
  HandoverShalomRequestDto,
  ShippingDetailResponseDto,
} from '../dto/shipping.dto';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';

@ApiTags('Shipping & Logistics (Almacén & Admin)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
@Controller('admin/shipping')
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Get()
  @ApiOperation({ summary: 'List all shipments across orders' })
  async listShippings() {
    return this.shippingService.listShippings();
  }

  @Get(':orderId')
  @ApiOperation({ summary: 'Get shipment tracking details for an order' })
  async getShipping(
    @Param('orderId', ParseBigIntPipe) orderId: bigint,
  ): Promise<ShippingDetailResponseDto> {
    return this.shippingService.getShipping(orderId);
  }

  @Post(':orderId/prepare')
  @ApiOperation({ summary: 'Advance shipment from PENDIENTE to PREPARANDO' })
  async startPreparation(
    @CurrentUser() user: CurrentUserPayload,
    @Param('orderId', ParseBigIntPipe) orderId: bigint,
  ): Promise<ShippingDetailResponseDto> {
    return this.shippingService.startPreparation(orderId, BigInt(user.sub));
  }

  @Post(':orderId/ready')
  @ApiOperation({ summary: 'Advance shipment from PREPARANDO to LISTO_DESPACHO' })
  async markReady(
    @CurrentUser() user: CurrentUserPayload,
    @Param('orderId', ParseBigIntPipe) orderId: bigint,
  ): Promise<ShippingDetailResponseDto> {
    return this.shippingService.markReadyForDispatch(orderId, BigInt(user.sub));
  }

  @Post(':orderId/handover-shalom')
  @ApiOperation({ summary: 'Advance shipment to ENTREGADO_A_SHALOM (requires Shalom guide and security PIN)' })
  async handoverToShalom(
    @CurrentUser() user: CurrentUserPayload,
    @Param('orderId', ParseBigIntPipe) orderId: bigint,
    @Body() dto: HandoverShalomRequestDto,
  ): Promise<ShippingDetailResponseDto> {
    return this.shippingService.handoverToShalom(orderId, dto, BigInt(user.sub));
  }

  @Post(':orderId/confirm-delivery')
  @ApiOperation({ summary: 'Confirm delivery to customer (ENTREGADO_CLIENTE). Completes the order.' })
  async confirmDelivery(
    @CurrentUser() user: CurrentUserPayload,
    @Param('orderId', ParseBigIntPipe) orderId: bigint,
    @Body() dto: ConfirmDeliveryRequestDto,
  ): Promise<ShippingDetailResponseDto> {
    return this.shippingService.confirmDelivery(orderId, dto, BigInt(user.sub));
  }
}
