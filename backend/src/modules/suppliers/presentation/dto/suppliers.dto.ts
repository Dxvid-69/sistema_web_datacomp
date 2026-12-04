import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateSupplierRequestDto {
  @ApiProperty({ example: 'Tech Data Perú S.A.C.' })
  @IsString()
  @IsNotEmpty({ message: 'La razón social o nombre es obligatorio.' })
  name!: string;

  @ApiPropertyOptional({ example: '20100123456' })
  @IsOptional()
  @Matches(/^[0-9]{11}$/, { message: 'El RUC debe tener 11 dígitos numéricos.' })
  ruc?: string;

  @ApiPropertyOptional({ example: '+51 987654321' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'ventas@techdata.pe' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'Av. El Derby 254, Surco' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Ing. Carlos Mendoza' })
  @IsOptional()
  @IsString()
  contact?: string;
}

export class UpdateSupplierRequestDto {
  @ApiPropertyOptional({ example: 'Tech Data Perú S.A.C.' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '+51 987654321' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'ventas@techdata.pe' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'Av. El Derby 254, Surco' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Ing. Carlos Mendoza' })
  @IsOptional()
  @IsString()
  contact?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  active?: boolean;
}

export class SupplierResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: 'Tech Data Perú S.A.C.' })
  name!: string;

  @ApiProperty({ example: '20100123456', nullable: true })
  ruc!: string | null;

  @ApiProperty({ example: '+51 987654321', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: 'ventas@techdata.pe', nullable: true })
  email!: string | null;

  @ApiProperty({ example: 'Av. El Derby 254, Surco', nullable: true })
  address!: string | null;

  @ApiProperty({ example: 'Ing. Carlos Mendoza', nullable: true })
  contact!: string | null;

  @ApiProperty({ example: true })
  active!: boolean;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  createdAt!: string;
}
