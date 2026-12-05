import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { IsArray, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Public } from '../../../shared/presentation/decorators/public.decorator';
import { JwtAuthGuard } from '../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../shared/presentation/decorators/roles.decorator';
import { CurrentUser } from '../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../shared/presentation/pipes/parse-bigint.pipe';
import { OperationsService } from '../application/services/operations.service';

class CreateClaimDto {
  @IsString() @IsNotEmpty() type!: 'RECLAMO' | 'QUEJA';
  @IsString() @IsNotEmpty() customerName!: string;
  @IsString() @IsNotEmpty() documentType!: string;
  @IsString() @IsNotEmpty() documentNumber!: string;
  @IsEmail() email!: string;
  @IsString() @IsNotEmpty() phone!: string;
  @IsOptional() @IsString() orderNumber?: string;
  @IsString() @IsNotEmpty() detail!: string;
  @IsString() @IsNotEmpty() consumerRequest!: string;
}

class RespondClaimDto {
  @IsString() @IsNotEmpty() status!: string;
  @IsOptional() @IsString() providerResponse?: string;
}

class CreateRmaDto {
  @IsString() @IsNotEmpty() orderNumber!: string;
  @IsString() @IsNotEmpty() productSku!: string;
  @IsString() @IsNotEmpty() productName!: string;
  @IsString() @IsNotEmpty() serialNumber!: string;
  @IsString() @IsNotEmpty() reason!: string;
  @IsOptional() @IsEmail() customerEmail?: string;
}

class UpdateRmaDto {
  @IsString() @IsNotEmpty() status!: string;
  @IsOptional() @IsString() diagnosis?: string;
  @IsOptional() @IsString() resolution?: string;
}

class SubscribeStockAlertDto {
  @IsString() @IsNotEmpty() productId!: string;
  @IsEmail() email!: string;
}

class GenerateQuotePdfDto {
  @IsOptional() @IsString() customerName?: string;
  @IsOptional() @IsString() documentNumber?: string;
  @IsArray() items!: Array<{ sku?: string; name: string; quantity: number; unitPrice: number }>;
}

class UploadImageDto {
  @IsString() @IsNotEmpty() filename!: string;
  @IsString() @IsNotEmpty() base64Data!: string;
}

@ApiTags('Operations (Claims, RMA, Lookup, Exports, Media)')
@Controller()
export class OperationsController {
  constructor(private readonly operationsService: OperationsService) {}

  // --- Libro de Reclamaciones ---
  @Public()
  @Post('claims')
  @ApiOperation({ summary: 'Registra un reclamo o queja en el Libro de Reclamaciones Virtual' })
  createClaim(@Body() dto: CreateClaimDto) {
    return this.operationsService.createClaim(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Get('admin/claims')
  listClaims() {
    return this.operationsService.listClaims();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Patch('admin/claims/:id')
  respondClaim(@Param('id', ParseBigIntPipe) id: bigint, @Body() dto: RespondClaimDto) {
    return this.operationsService.respondClaim(id, dto);
  }

  // --- Garantías & RMA (Control S/N) ---
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('rma')
  createRma(@Body() dto: CreateRmaDto, @CurrentUser() user: any) {
    return this.operationsService.createRma(dto, BigInt(user.sub), user.email);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('rma/me')
  listMyRma(@CurrentUser() user: any) {
    return this.operationsService.listMyRma(BigInt(user.sub), user.email);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Get('admin/rma')
  listAllRma() {
    return this.operationsService.listAllRma();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Patch('admin/rma/:id')
  updateRma(@Param('id', ParseBigIntPipe) id: bigint, @Body() dto: UpdateRmaDto) {
    return this.operationsService.updateRma(id, dto);
  }

  // --- Alertas de Stock ---
  @Public()
  @Post('catalog/stock-alerts')
  subscribeStockAlert(@Body() dto: SubscribeStockAlertDto) {
    return this.operationsService.subscribeStockAlert(BigInt(dto.productId), dto.email);
  }

  // --- Consulta DNI / RUC ---
  @Public()
  @Get('customers/lookup/:type/:number')
  lookupDocument(@Param('type') type: string, @Param('number') number: string) {
    return this.operationsService.lookupDocument(type, number);
  }

  // --- Cotización B2B PDF ---
  @Public()
  @Post('orders/quote-pdf')
  async downloadQuotePdf(@Body() dto: GenerateQuotePdfDto, @Res() res: Response) {
    const buffer = await this.operationsService.generateQuotePdf(dto);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="COTIZACION_DATACOMP.pdf"');
    res.send(buffer);
  }

  // --- Exportaciones Contables CSV / Excel ---
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Get('admin/billing/export-sales-csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="registro_ventas_datacomp.csv"')
  exportSalesCsv() {
    return this.operationsService.exportSalesCsv();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Get('admin/inventory/export-kardex-csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="kardex_inventario_datacomp.csv"')
  exportKardexCsv() {
    return this.operationsService.exportKardexCsv();
  }

  // --- Subida de Imágenes ---
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AdminRole.ADMIN)
  @Post('admin/products/upload-image')
  uploadProductImage(@Body() dto: UploadImageDto) {
    return this.operationsService.saveUploadedImage(dto);
  }
}
