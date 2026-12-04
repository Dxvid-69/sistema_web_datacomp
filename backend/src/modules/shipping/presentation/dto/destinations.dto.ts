import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PickupLocationDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  department!: string;

  @ApiProperty()
  province!: string;

  @ApiProperty()
  district!: string;

  @ApiProperty()
  address!: string;

  @ApiPropertyOptional()
  reference?: string;

  @ApiPropertyOptional()
  phone?: string;

  @ApiPropertyOptional()
  schedule?: string;

  @ApiProperty()
  active!: boolean;
}

export class CreatePickupLocationDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ default: 'Lima' })
  @IsNotEmpty()
  @IsString()
  department!: string;

  @ApiProperty({ default: 'Lima' })
  @IsNotEmpty()
  @IsString()
  province!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  district!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  schedule?: string;
}

export class UpdatePickupLocationDto extends CreatePickupLocationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class ShalomAgencyDto {
  @ApiProperty()
  id!: string;

  @ApiPropertyOptional()
  externalCode?: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  department!: string;

  @ApiPropertyOptional()
  province?: string;

  @ApiPropertyOptional()
  district?: string;

  @ApiProperty()
  address!: string;

  @ApiPropertyOptional()
  phone?: string;

  @ApiPropertyOptional()
  schedule?: string;

  @ApiProperty()
  active!: boolean;
}

export class CreateShalomAgencyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  externalCode?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  department!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  schedule?: string;
}

export class UpdateShalomAgencyDto extends CreateShalomAgencyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
