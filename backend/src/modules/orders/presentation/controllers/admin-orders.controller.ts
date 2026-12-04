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
import { OrdersService } from '../../application/services/orders.service';
import {
  CancelOrderRequestDto,
  ListOrdersQueryDto,
  OrderResponseDto,
  OrderSummaryResponseDto,
} from '../dto/orders.dto';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@ApiTags('Orders (Admin & Ventas)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN, AdminRole.VENTAS)
@Controller('admin/orders')
export class AdminOrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'List all store orders (Admin/Ventas)' })
  async listAllOrders(
    @Query() query: ListOrdersQueryDto,
  ): Promise<PaginatedResponseDto<OrderSummaryResponseDto>> {
    return this.ordersService.listAllOrders(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details by ID (Admin/Ventas)' })
  async getOrder(
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<OrderResponseDto> {
    return this.ordersService.getOrderById(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update order status (Admin/Ventas)' })
  async updateStatus(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: { status: string },
  ): Promise<OrderResponseDto> {
    return this.ordersService.updateOrderStatus(id, dto.status, BigInt(user.sub));
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel order by admin/sales' })
  async cancelOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: CancelOrderRequestDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.cancelOrder(id, dto.reason, BigInt(user.sub));
  }
}
