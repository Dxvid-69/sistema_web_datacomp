import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, ValidateIf } from 'class-validator';

export class UpdateCustomerProfileRequestDto {
  @ApiProperty({ example: 'Juan Pérez García', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({ example: '+51 987654321', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'DNI', required: false, enum: ['DNI', 'RUC'] })
  @IsOptional()
  @IsIn(['DNI', 'RUC'], { message: 'El tipo de documento debe ser DNI o RUC' })
  documentType?: string;

  @ApiProperty({ example: '12345678', required: false })
  @ValidateIf((o) => o.documentType !== undefined)
  @IsString()
  @IsNotEmpty()
  documentNumber?: string;
}

export class CustomerProfileResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Juan Pérez' })
  name!: string;

  @ApiProperty({ example: 'juan.perez@example.com', nullable: true })
  email!: string | null;

  @ApiProperty({ example: '+51 987654321', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: 'DNI', nullable: true })
  documentType!: string | null;

  @ApiProperty({ example: '12345678', nullable: true })
  documentNumber!: string | null;

  @ApiProperty({ example: true })
  registered!: boolean;

  @ApiProperty({ example: true })
  active!: boolean;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  createdAt!: string;
}

export class FavoriteProductDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'LAP-ASUS-001' })
  sku!: string;

  @ApiProperty({ example: 'Laptop ASUS ROG' })
  name!: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80', nullable: true })
  imagen_url!: string | null;

  @ApiProperty({ example: '5299.00' })
  price!: string;

  @ApiProperty({ example: '5.00' })
  discount!: string;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  addedAt!: string;
}
