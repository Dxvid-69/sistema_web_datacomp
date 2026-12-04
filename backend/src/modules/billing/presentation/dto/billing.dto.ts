import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class IssueReceiptRequestDto {
  @ApiProperty({ description: 'ID of the confirmed order to issue receipt for' })
  @IsNotEmpty()
  @IsString()
  orderId!: string;

  @ApiPropertyOptional({ description: 'Optional specific series ID to use' })
  @IsOptional()
  @IsString()
  seriesId?: string;
}

export class VoidReceiptRequestDto {
  @ApiProperty({ description: 'Reason for voiding the receipt' })
  @IsNotEmpty()
  @IsString()
  reason!: string;
}

export class ReceiptItemResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  productSku!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  unitMeasure!: string;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  unitPrice!: string;

  @ApiProperty()
  discount!: string;

  @ApiProperty()
  subtotal!: string;

  @ApiProperty()
  tax!: string;

  @ApiProperty()
  total!: string;
}

export class ReceiptResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  orderId!: string;

  @ApiPropertyOptional()
  orderNumber?: string;

  @ApiProperty()
  series!: string;

  @ApiPropertyOptional()
  seriesType?: string;

  @ApiProperty()
  number!: string;

  @ApiProperty({ example: 'B001-00000001' })
  fullNumber!: string;

  @ApiProperty()
  issuerName!: string;

  @ApiPropertyOptional()
  issuerRuc?: string;

  @ApiPropertyOptional()
  issuerAddress?: string;

  @ApiPropertyOptional()
  issuerPhone?: string;

  @ApiPropertyOptional()
  issuerEmail?: string;

  @ApiProperty()
  customerName!: string;

  @ApiProperty()
  customerDocumentType!: string;

  @ApiProperty()
  customerDocument!: string;

  @ApiPropertyOptional()
  customerAddress?: string;

  @ApiPropertyOptional()
  paymentMethod?: string;

  @ApiProperty()
  currency!: string;

  @ApiProperty()
  subtotal!: string;

  @ApiProperty()
  discount!: string;

  @ApiProperty()
  tax!: string;

  @ApiProperty()
  total!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  issuedAt!: Date;

  @ApiPropertyOptional()
  hashCode?: string;

  @ApiPropertyOptional({ type: [ReceiptItemResponseDto] })
  items?: ReceiptItemResponseDto[];

  @ApiPropertyOptional()
  voidReason?: string;

  @ApiPropertyOptional()
  voidedAt?: Date;
}
