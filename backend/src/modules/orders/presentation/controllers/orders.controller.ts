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
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@ApiTags('Orders (Customer)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('me')
  @ApiOperation({ summary: 'List orders of the authenticated customer' })
  async listMyOrders(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: ListOrdersQueryDto,
  ): Promise<PaginatedResponseDto<OrderSummaryResponseDto>> {
    return this.ordersService.listMyOrders(BigInt(user.sub), query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details for authenticated customer' })
  async getOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<OrderResponseDto> {
    const customerId = user.actorType === 'CUSTOMER' ? BigInt(user.sub) : undefined;
    return this.ordersService.getOrderById(id, customerId);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel order by customer' })
  async cancelOrder(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: CancelOrderRequestDto,
  ): Promise<OrderResponseDto> {
    return this.ordersService.cancelOrder(id, dto.reason);
  }
}
