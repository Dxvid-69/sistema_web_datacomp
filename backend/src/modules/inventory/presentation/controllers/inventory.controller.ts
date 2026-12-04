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
import { InventoryService } from '../../application/services/inventory.service';
import { AdjustStockRequestDto, InventoryResponseDto } from '../dto/inventory.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Admin Inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
@Controller('admin/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Listar inventario de productos y disponibilidad' })
  async list(@Query() pagination: PaginationQueryDto) {
    return this.inventoryService.listInventory(pagination);
  }

  @Get('movements')
  @ApiOperation({ summary: 'Listar todos los movimientos de inventario (Kardex global)' })
  async listAllMovements(@Query() pagination: PaginationQueryDto) {
    return this.inventoryService.listAllMovements(pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar inventario de un producto por ID' })
  async getById(@Param('id', ParseBigIntPipe) id: bigint): Promise<InventoryResponseDto> {
    return this.inventoryService.getInventory(id);
  }

  @Post(':id/adjustments')
  @ApiOperation({ summary: 'Realizar ajuste manual de stock (Kardex)' })
  async adjust(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: AdjustStockRequestDto,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<InventoryResponseDto> {
    return this.inventoryService.adjustStock(id, dto, BigInt(user.sub));
  }

  @Get(':id/movements')
  @ApiOperation({ summary: 'Listar movimientos de inventario (Kardex) de un producto' })
  async listMovements(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Query() pagination: PaginationQueryDto,
  ) {
    return this.inventoryService.listMovements(id, pagination);
  }
}
