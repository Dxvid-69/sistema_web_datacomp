import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PurchasesService } from '../../application/services/purchases.service';
import { CreatePurchaseRequestDto, PurchaseResponseDto } from '../dto/purchases.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Admin Purchases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
@Controller('admin/purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar nueva orden de compra (PENDIENTE)' })
  async create(
    @Body() dto: CreatePurchaseRequestDto,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<PurchaseResponseDto> {
    return this.purchasesService.createPurchase(dto, BigInt(user.sub));
  }

  @Get()
  @ApiOperation({ summary: 'Listar órdenes de compra' })
  async list(@Query() pagination: PaginationQueryDto) {
    return this.purchasesService.listPurchases(pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de orden de compra' })
  async getById(@Param('id', ParseBigIntPipe) id: bigint): Promise<PurchaseResponseDto> {
    return this.purchasesService.getPurchaseById(id);
  }

  @Post(':id/receive')
  @ApiOperation({ summary: 'Recibir compra en almacén: incrementa stock e ingresa Kardex de forma atómica' })
  async receive(@Param('id', ParseBigIntPipe) id: bigint): Promise<PurchaseResponseDto> {
    return this.purchasesService.receivePurchase(id);
  }

  @Roles(AdminRole.ADMIN)
  @Post(':id/cancel')
  @ApiOperation({ summary: 'Anular orden de compra pendiente' })
  async cancel(@Param('id', ParseBigIntPipe) id: bigint): Promise<PurchaseResponseDto> {
    return this.purchasesService.cancelPurchase(id);
  }
}
