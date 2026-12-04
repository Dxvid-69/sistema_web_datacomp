import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';

export class OrderDetailResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  productId!: string;

  @ApiProperty()
  productSku!: string;

  @ApiProperty()
  productName!: string;

  @ApiPropertyOptional()
  imageUrl?: string | null;

  @ApiPropertyOptional()
  brand?: string;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  unitPrice!: string;

  @ApiProperty()
  discountPercentage!: string;

  @ApiProperty()
  discount!: string;

  @ApiProperty()
  tax!: string;

  @ApiProperty()
  total!: string;
}

export class OrderBillingResponseDto {
  @ApiProperty()
  receiptType!: string;

  @ApiProperty()
  documentType!: string;

  @ApiProperty()
  documentNumber!: string;

  @ApiProperty()
  legalName!: string;

  @ApiProperty()
  phone!: string;

  @ApiProperty()
  email!: string;

  @ApiPropertyOptional()
  taxAddress?: string;
}

export class OrderConsigneeResponseDto {
  @ApiProperty()
  fullName!: string;

  @ApiProperty()
  documentType!: string;

  @ApiProperty()
  documentNumber!: string;

  @ApiProperty()
  phone!: string;
}

export class OrderShippingResponseDto {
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
  shalomOrderNumber?: string;

  @ApiPropertyOptional()
  shalomCode?: string;
}

export class OrderEventResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  origin!: string;

  @ApiProperty()
  eventType!: string;

  @ApiPropertyOptional()
  stateBefore?: string;

  @ApiProperty()
  stateNew!: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  occurredAt!: Date;
}

export class OrderResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  number!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  currency!: string;

  @ApiProperty()
  subtotal!: string;

  @ApiProperty()
  discount!: string;

  @ApiProperty()
  shippingCost!: string;

  @ApiProperty()
  tax!: string;

  @ApiProperty()
  total!: string;

  @ApiPropertyOptional()
  reservationExpiresAt?: Date;

  @ApiPropertyOptional()
  customerNotes?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiPropertyOptional()
  invoiceNumber?: string;

  @ApiProperty({ type: [OrderDetailResponseDto] })
  details!: OrderDetailResponseDto[];

  @ApiPropertyOptional({ type: OrderBillingResponseDto })
  billing?: OrderBillingResponseDto;

  @ApiPropertyOptional({ type: OrderConsigneeResponseDto })
  consignee?: OrderConsigneeResponseDto;

  @ApiPropertyOptional({ type: OrderShippingResponseDto })
  shipping?: OrderShippingResponseDto;

  @ApiProperty({ type: [OrderEventResponseDto] })
  events!: OrderEventResponseDto[];
}

export class OrderSummaryResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  number!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  currency!: string;

  @ApiProperty()
  total!: string;

  @ApiProperty()
  totalItems!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiPropertyOptional()
  subtotal?: string;

  @ApiPropertyOptional()
  discount?: string;

  @ApiPropertyOptional()
  shippingCost?: string;

  @ApiPropertyOptional()
  invoiceNumber?: string;

  @ApiPropertyOptional({ type: OrderShippingResponseDto })
  shipping?: OrderShippingResponseDto;

  @ApiPropertyOptional({ type: OrderConsigneeResponseDto })
  consignee?: OrderConsigneeResponseDto;

  @ApiPropertyOptional({ type: [OrderDetailResponseDto] })
  details?: Partial<OrderDetailResponseDto>[];
}

export class ListOrdersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by order status' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class CancelOrderRequestDto {
  @ApiProperty({ description: 'Reason for cancellation' })
  @IsNotEmpty()
  @IsString()
  reason!: string;
}
