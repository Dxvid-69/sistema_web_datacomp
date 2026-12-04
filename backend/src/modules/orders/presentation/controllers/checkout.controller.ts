import { Body, Controller, ForbiddenException, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CheckoutService } from '../../application/services/checkout.service';
import { CheckoutResponseDto, CreateCheckoutRequestDto } from '../dto/checkout.dto';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';

@ApiTags('Checkout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Post()
  @ApiOperation({ summary: 'Create order and checkout from active cart (authenticated customer only)' })
  async createCheckout(
    @Body() dto: CreateCheckoutRequestDto,
    @CurrentUser() user: CurrentUserPayload,
  ): Promise<CheckoutResponseDto> {
    if (!user?.sub || user.actorType !== 'CUSTOMER') {
      throw new ForbiddenException('Debes iniciar sesión con tu cuenta de cliente para realizar el checkout.');
    }
    return this.checkoutService.createCheckout(dto, BigInt(user.sub));
  }
}
