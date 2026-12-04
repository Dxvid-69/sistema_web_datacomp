import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomersService } from '../../application/services/customers.service';
import { CustomerProfileResponseDto, FavoriteProductDto, UpdateCustomerProfileRequestDto } from '../dto/customers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Obtener perfil del cliente autenticado' })
  async getMyProfile(@CurrentUser() user: CurrentUserPayload): Promise<CustomerProfileResponseDto> {
    return this.customersService.getProfile(BigInt(user.sub));
  }

  @Patch('me')
  @ApiOperation({ summary: 'Actualizar perfil del cliente autenticado' })
  async updateMyProfile(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateCustomerProfileRequestDto,
  ): Promise<CustomerProfileResponseDto> {
    return this.customersService.updateProfile(BigInt(user.sub), dto);
  }

  @Get('me/favorites')
  @ApiOperation({ summary: 'Listar productos favoritos del cliente' })
  async listFavorites(@CurrentUser() user: CurrentUserPayload): Promise<FavoriteProductDto[]> {
    return this.customersService.listFavorites(BigInt(user.sub));
  }

  @Post('me/favorites/:productId')
  @ApiOperation({ summary: 'Agregar producto a favoritos' })
  async addFavorite(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseBigIntPipe) productId: bigint,
  ) {
    return this.customersService.addFavorite(BigInt(user.sub), productId);
  }

  @Delete('me/favorites/:productId')
  @ApiOperation({ summary: 'Remover producto de favoritos' })
  async removeFavorite(
    @CurrentUser() user: CurrentUserPayload,
    @Param('productId', ParseBigIntPipe) productId: bigint,
  ) {
    return this.customersService.removeFavorite(BigInt(user.sub), productId);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles(AdminRole.ADMIN, AdminRole.VENTAS)
  @ApiOperation({ summary: 'Listar todos los clientes (Acceso administrativo)' })
  async listAllForAdmin(@Query() pagination: PaginationQueryDto) {
    return this.customersService.listCustomersAdmin(pagination);
  }
}
