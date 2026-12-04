import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min, ValidateNested } from 'class-validator';

export class PurchaseItemInputDto {
  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ example: 10 })
  @IsInt()
  @IsPositive()
  quantity!: number;

  @ApiProperty({ example: 4200.0, description: 'Costo unitario de compra neto' })
  @IsNumber()
  @Min(0)
  unitCost!: number;
}

export class CreatePurchaseRequestDto {
  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  supplierId!: string;

  @ApiProperty({ example: 'COM-2026-001' })
  @IsString()
  @IsNotEmpty()
  number!: string;

  @ApiProperty({ type: [PurchaseItemInputDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => PurchaseItemInputDto)
  items!: PurchaseItemInputDto[];

  @ApiPropertyOptional({ example: 'Lote de laptops ASUS ROG' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({ example: 'https://datacomp.pe/docs/factura-proveedor.pdf' })
  @IsOptional()
  @IsString()
  documentUrl?: string;
}

export class PurchaseDetailResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: '1' })
  productId!: string;

  @ApiProperty({ example: 'LAP-ASUS-001' })
  sku!: string;

  @ApiProperty({ example: 'Laptop ASUS ROG' })
  productName!: string;

  @ApiProperty({ example: 10 })
  quantity!: number;

  @ApiProperty({ example: '4200.00' })
  unitCost!: string;

  @ApiProperty({ example: '42000.00' })
  subtotal!: string;
}

export class PurchaseResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'COM-2026-001' })
  number!: string;

  @ApiProperty({ example: '1' })
  supplierId!: string;

  @ApiProperty({ example: 'Tech Data Perú' })
  supplierName!: string;

  @ApiProperty({ example: '2026-11-27' })
  date!: string;

  @ApiProperty({ example: 'PEN' })
  currency!: string;

  @ApiProperty({ example: '42000.00' })
  subtotal!: string;

  @ApiProperty({ example: '7560.00' })
  tax!: string;

  @ApiProperty({ example: '49560.00' })
  total!: string;

  @ApiProperty({ example: 'PENDIENTE', enum: ['PENDIENTE', 'RECIBIDA', 'ANULADA'] })
  status!: string;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z', nullable: true })
  receivedAt!: string | null;

  @ApiProperty({ type: [PurchaseDetailResponseDto] })
  details!: PurchaseDetailResponseDto[];

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  createdAt!: string;
}
