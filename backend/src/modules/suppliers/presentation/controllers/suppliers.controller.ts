import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SuppliersService } from '../../application/services/suppliers.service';
import { CreateSupplierRequestDto, SupplierResponseDto, UpdateSupplierRequestDto } from '../dto/suppliers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Admin Suppliers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.ALMACEN)
@Controller('admin/suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar nuevo proveedor' })
  async create(@Body() dto: CreateSupplierRequestDto): Promise<SupplierResponseDto> {
    return this.suppliersService.createSupplier(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar proveedores' })
  async list(@Query() pagination: PaginationQueryDto) {
    return this.suppliersService.listSuppliers(pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de proveedor por ID' })
  async getById(@Param('id', ParseBigIntPipe) id: bigint): Promise<SupplierResponseDto> {
    return this.suppliersService.getSupplierById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos de proveedor' })
  async update(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateSupplierRequestDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.updateSupplier(id, dto);
  }
}
