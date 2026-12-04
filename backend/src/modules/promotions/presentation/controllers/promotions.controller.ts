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
import { PromotionsService } from '../../application/services/promotions.service';
import {
  CouponResponseDto,
  CreateCouponRequestDto,
  CreatePromotionRequestDto,
  PromotionResponseDto,
  ValidateCouponRequestDto,
} from '../dto/promotions.dto';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Promotions & Coupons')
@Controller()
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  // --- Public Endpoints ---
  @Public()
  @Get('promotions')
  @ApiOperation({ summary: 'Listar promociones vigentes por producto' })
  async listActivePromotions(): Promise<PromotionResponseDto[]> {
    return this.promotionsService.listActivePromotions();
  }

  @Public()
  @Post('promotions/coupons/validate')
  @ApiOperation({ summary: 'Validar vigencia, montos y límites de un cupón' })
  async validateCoupon(@Body() dto: ValidateCouponRequestDto) {
    return this.promotionsService.validateCoupon(dto);
  }

  // --- Admin Endpoints ---
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN, AdminRole.VENTAS)
  @Get('admin/promotions')
  @ApiOperation({ summary: 'Listar todas las promociones (activas, programadas e inactivas)' })
  async listAllPromotions() {
    return this.promotionsService.listAllPromotions();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Post('admin/promotions')
  @ApiOperation({ summary: 'Crear promoción por producto (con validación GiST)' })
  async createPromotion(@Body() dto: CreatePromotionRequestDto): Promise<PromotionResponseDto> {
    return this.promotionsService.createPromotion(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Patch('admin/promotions/:id')
  @ApiOperation({ summary: 'Actualizar promoción por producto' })
  async updatePromotion(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: any,
  ) {
    return this.promotionsService.updatePromotion(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Post('admin/coupons')
  @ApiOperation({ summary: 'Crear nuevo cupón de descuento' })
  async createCoupon(@Body() dto: CreateCouponRequestDto): Promise<CouponResponseDto> {
    return this.promotionsService.createCoupon(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN, AdminRole.VENTAS)
  @Get('admin/coupons')
  @ApiOperation({ summary: 'Listar cupones y estadísticas de uso' })
  async listCoupons(): Promise<CouponResponseDto[]> {
    return this.promotionsService.listCoupons();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Patch('admin/coupons/:id')
  @ApiOperation({ summary: 'Actualizar cupón de descuento' })
  async updateCoupon(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: any,
  ) {
    return this.promotionsService.updateCoupon(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Patch('admin/coupons/:id/deactivate')
  @ApiOperation({ summary: 'Desactivar cupón de descuento' })
  async deactivateCoupon(@Param('id', ParseBigIntPipe) id: bigint) {
    return this.promotionsService.deactivateCoupon(id);
  }
}
