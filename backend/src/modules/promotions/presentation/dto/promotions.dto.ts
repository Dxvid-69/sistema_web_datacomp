import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Max, Min } from 'class-validator';

export class CreatePromotionRequestDto {
  @ApiProperty({ example: '1' })
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({ example: 'Cyber Datacomp 2026' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'Descuento especial por campaña' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 15.0, description: 'Porcentaje de descuento (0 < x <= 100)' })
  @IsNumber()
  @Min(0.01)
  @Max(100)
  discountPercentage!: number;

  @ApiProperty({ example: '2026-11-28T00:00:00.000Z' })
  @IsDateString()
  startsAt!: string;

  @ApiProperty({ example: '2026-12-05T23:59:59.000Z' })
  @IsDateString()
  endsAt!: string;
}

export class PromotionResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: '1' })
  productId!: string;

  @ApiProperty({ example: 'Cyber Datacomp 2026' })
  name!: string;

  @ApiProperty({ example: 'Descuento especial...', nullable: true })
  description!: string | null;

  @ApiProperty({ example: '15.00' })
  discountPercentage!: string;

  @ApiProperty({ example: '2026-11-28T00:00:00.000Z' })
  startsAt!: string;

  @ApiProperty({ example: '2026-12-05T23:59:59.000Z' })
  endsAt!: string;

  @ApiProperty({ example: true })
  active!: boolean;
}

export class CreateCouponRequestDto {
  @ApiProperty({ example: 'BLACKFRIDAY2026' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 10.0, description: 'Porcentaje de descuento 1-100' })
  @IsNumber()
  @Min(0.01)
  @Max(100)
  discountPercentage!: number;

  @ApiPropertyOptional({ example: 100.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minimumPurchase?: number;

  @ApiPropertyOptional({ example: 500 })
  @IsOptional()
  @IsInt()
  @IsPositive()
  maxUses?: number;

  @ApiPropertyOptional({ example: '2026-11-28T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2026-12-01T23:59:59.000Z' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class ValidateCouponRequestDto {
  @ApiProperty({ example: 'DATACOMP10' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 250.0 })
  @IsNumber()
  @Min(0)
  subtotal!: number;
}

export class CouponResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'DATACOMP10' })
  code!: string;

  @ApiProperty({ example: '10.00' })
  discountPercentage!: string;

  @ApiProperty({ example: '100.00' })
  minimumPurchase!: string;

  @ApiProperty({ example: 1000, nullable: true })
  maxUses!: number | null;

  @ApiProperty({ example: 45, description: 'Usos actuales contabilizados' })
  currentUses!: number;

  @ApiProperty({ example: true })
  active!: boolean;

  @ApiProperty({ example: '2026-11-28T00:00:00.000Z', nullable: true })
  startDate!: string | null;

  @ApiProperty({ example: '2026-12-05T23:59:59.000Z', nullable: true })
  endDate!: string | null;
}
