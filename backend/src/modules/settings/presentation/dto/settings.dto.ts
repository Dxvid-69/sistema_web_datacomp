import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsNumber, IsOptional, IsString, Matches, Max, Min } from 'class-validator';

export class UpdateStoreSettingRequestDto {
  @ApiPropertyOptional({ example: 'Datacomp Technologies' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'DATACOMP S.A.C.' })
  @IsOptional()
  @IsString()
  businessName?: string;

  @ApiPropertyOptional({ example: '20601234567' })
  @IsOptional()
  @Matches(/^[0-9]{11}$/, { message: 'El RUC debe tener 11 dígitos numéricos' })
  ruc?: string;

  @ApiPropertyOptional({ example: 'contacto@datacomp.pe' })
  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @ApiPropertyOptional({ example: '+51 987654321' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'Av. Garcilaso de la Vega 1348, Lima' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 18.0, description: 'Porcentaje de impuesto IGV (0-100)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taxPercentage?: number;

  @ApiPropertyOptional({ example: 'https://datacomp.pe/logo.png' })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiPropertyOptional({ example: 'ACTIVA', enum: ['ACTIVA', 'MANTENIMIENTO'] })
  @IsOptional()
  @IsIn(['ACTIVA', 'MANTENIMIENTO'])
  status?: string;
}

export class StoreSettingResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Datacomp Technologies' })
  name!: string;

  @ApiProperty({ example: 'datacomp-pe' })
  slug!: string;

  @ApiProperty({ example: 'DATACOMP S.A.C.', nullable: true })
  businessName!: string | null;

  @ApiProperty({ example: '20601234567', nullable: true })
  ruc!: string | null;

  @ApiProperty({ example: 'contacto@datacomp.pe', nullable: true })
  contactEmail!: string | null;

  @ApiProperty({ example: '+51 987654321', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: 'Av. Garcilaso de la Vega 1348, Lima', nullable: true })
  address!: string | null;

  @ApiProperty({ example: 'PEN' })
  currency!: string;

  @ApiProperty({ example: 'America/Lima' })
  timezone!: string;

  @ApiProperty({ example: '18.00' })
  taxPercentage!: string;

  @ApiProperty({ example: 'https://datacomp.pe/logo.png', nullable: true })
  logoUrl!: string | null;

  @ApiProperty({ example: 'ACTIVA' })
  status!: string;
}
