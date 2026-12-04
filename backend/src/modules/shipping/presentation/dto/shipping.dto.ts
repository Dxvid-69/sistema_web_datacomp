import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class AdvanceShippingStatusDto {
  @ApiPropertyOptional({ description: 'Notes or internal comments' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class HandoverShalomRequestDto {
  @ApiProperty({ example: 'SH-2026-998811' })
  @IsNotEmpty()
  @IsString()
  shalomOrderNumber!: string;

  @ApiProperty({ example: 'LIM-12345' })
  @IsNotEmpty()
  @IsString()
  shalomCode!: string;

  @ApiPropertyOptional({ description: 'Optional security PIN / key for Shalom agency pickup' })
  @IsOptional()
  @IsString()
  shalomKey?: string;

  @ApiPropertyOptional({ example: 'Agencia Central La Victoria' })
  @IsOptional()
  @IsString()
  agencyOriginName?: string;
}

export class ConfirmDeliveryRequestDto {
  @ApiPropertyOptional({ description: 'Delivery observations' })
  @IsOptional()
  @IsString()
  deliveryNote?: string;

  @ApiPropertyOptional({ description: 'URL to signed receipt or photo proof' })
  @IsOptional()
  @IsString()
  deliveryProofUrl?: string;
}

export class ShippingDetailResponseDto {
  @ApiProperty()
  orderId!: string;

  @ApiProperty()
  deliveryMethod!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  destinationName!: string;

  @ApiProperty()
  destinationDepartment!: string;

  @ApiPropertyOptional()
  destinationProvince?: string;

  @ApiPropertyOptional()
  destinationDistrict?: string;

  @ApiProperty()
  destinationAddress!: string;

  @ApiPropertyOptional()
  destinationPhone?: string;

  @ApiPropertyOptional()
  destinationSchedule?: string;

  @ApiPropertyOptional()
  shalomOrderNumber?: string;

  @ApiPropertyOptional()
  shalomCode?: string;

  @ApiPropertyOptional()
  agencyOriginName?: string;

  @ApiPropertyOptional()
  agencyHandoverAt?: Date;

  @ApiPropertyOptional()
  customerDeliveredAt?: Date;

  @ApiPropertyOptional()
  deliveryNote?: string;

  @ApiPropertyOptional()
  deliveryProofUrl?: string;
}
