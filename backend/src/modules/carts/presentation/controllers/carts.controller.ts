import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CartsService } from '../../application/services/carts.service';
import {
  AddCartItemRequestDto,
  UpdateCartItemRequestDto,
  MergeCartRequestDto,
  CartSummaryResponseDto,
} from '../dto/carts.dto';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';

@ApiTags('Carts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  private assertCustomer(user?: CurrentUserPayload): bigint {
    if (!user?.sub || user.actorType !== 'CUSTOMER') {
      throw new ForbiddenException('Debes iniciar sesión con tu cuenta de cliente para usar el carrito.');
    }
    return BigInt(user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Get or create an active cart for authenticated customer' })
  async getOrCreateCart(@CurrentUser() user: CurrentUserPayload) {
    const customerId = this.assertCustomer(user);
    const result = await this.cartsService.getOrCreateCart(customerId, undefined);
    const summary = await this.cartsService.getCartSummary(result.id);
    return summary;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get cart details and pricing breakdown' })
  @ApiQuery({ name: 'coupon', required: false, description: 'Optional coupon code to preview discount' })
  async getCart(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Query('coupon') couponCode?: string,
  ): Promise<CartSummaryResponseDto> {
    this.assertCustomer(user);
    return this.cartsService.getCartSummary(id, couponCode);
  }

  @Post(':id/items')
  @ApiOperation({ summary: 'Add product to cart' })
  async addItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: AddCartItemRequestDto,
  ): Promise<CartSummaryResponseDto> {
    this.assertCustomer(user);
    return this.cartsService.addItem(id, BigInt(dto.productId), dto.quantity);
  }

  @Patch(':id/items/:itemId')
  @ApiOperation({ summary: 'Update item quantity in cart' })
  async updateItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Param('itemId', ParseBigIntPipe) itemId: bigint,
    @Body() dto: UpdateCartItemRequestDto,
  ): Promise<CartSummaryResponseDto> {
    this.assertCustomer(user);
    return this.cartsService.updateItem(id, itemId, dto.quantity);
  }

  @Delete(':id/items/:itemId')
  @ApiOperation({ summary: 'Remove item from cart' })
  async removeItem(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
    @Param('itemId', ParseBigIntPipe) itemId: bigint,
  ): Promise<CartSummaryResponseDto> {
    this.assertCustomer(user);
    return this.cartsService.removeItem(id, itemId);
  }

  @Post('merge')
  @ApiOperation({ summary: 'Merge guest cart items into authenticated customer cart' })
  async mergeCart(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: MergeCartRequestDto,
  ): Promise<CartSummaryResponseDto> {
    const customerId = this.assertCustomer(user);
    return this.cartsService.mergeGuestCart(customerId, dto.guestToken);
  }
}
