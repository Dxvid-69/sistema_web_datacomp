import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';
import {
  BillingDocumentType,
  ConsigneeDocumentType,
  DeliveryMethod,
  ReceiptType,
} from '../../domain/enums/order-status.enum';

export class BillingRequestDto {
  @ApiProperty({ enum: ReceiptType, example: ReceiptType.BOLETA })
  @IsEnum(ReceiptType)
  receiptType!: ReceiptType;

  @ApiProperty({ enum: BillingDocumentType, example: BillingDocumentType.DNI })
  @IsEnum(BillingDocumentType)
  documentType!: BillingDocumentType;

  @ApiProperty({ example: '72345678' })
  @IsNotEmpty()
  @IsString()
  @Length(8, 20)
  documentNumber!: string;

  @ApiProperty({ example: 'Juan Pérez García' })
  @IsNotEmpty()
  @IsString()
  legalName!: string;

  @ApiProperty({ example: '987654321' })
  @IsNotEmpty()
  @IsString()
  phone!: string;

  @ApiProperty({ example: 'cliente@example.com' })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ example: 'Av. Las Flores 123, San Isidro, Lima' })
  @IsOptional()
  @IsString()
  taxAddress?: string;
}

export class ConsigneeRequestDto {
  @ApiProperty({ example: 'Carlos Mendoza' })
  @IsNotEmpty()
  @IsString()
  fullName!: string;

  @ApiProperty({ enum: ConsigneeDocumentType, example: ConsigneeDocumentType.DNI })
  @IsEnum(ConsigneeDocumentType)
  documentType!: ConsigneeDocumentType;

  @ApiProperty({ example: '45678912' })
  @IsNotEmpty()
  @IsString()
  documentNumber!: string;

  @ApiProperty({ example: '912345678' })
  @IsNotEmpty()
  @IsString()
  phone!: string;
}

export class CreateCheckoutRequestDto {
  @ApiProperty({ description: 'ID of the active cart to checkout' })
  @IsNotEmpty()
  @IsString()
  cartId!: string;

  @ApiProperty({ enum: DeliveryMethod, example: DeliveryMethod.RETIRO })
  @IsEnum(DeliveryMethod)
  deliveryMethod!: DeliveryMethod;

  @ApiPropertyOptional({ description: 'Required if deliveryMethod is RETIRO' })
  @IsOptional()
  @IsString()
  pickupLocationId?: string;

  @ApiPropertyOptional({ description: 'Required if deliveryMethod is ENVIO' })
  @IsOptional()
  @IsString()
  shalomAgencyId?: string;

  @ApiPropertyOptional({ example: 'BIENVENIDO10' })
  @IsOptional()
  @IsString()
  couponCode?: string;

  @ApiPropertyOptional({ description: 'Optional instructions or delivery notes' })
  @IsOptional()
  @IsString()
  customerNotes?: string;

  @ApiProperty({ type: BillingRequestDto })
  @ValidateNested()
  @Type(() => BillingRequestDto)
  billing!: BillingRequestDto;

  @ApiPropertyOptional({ type: ConsigneeRequestDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ConsigneeRequestDto)
  consignee?: ConsigneeRequestDto;

  @ApiPropertyOptional({ description: 'URL de retorno tras pago exitoso en Stripe' })
  @IsOptional()
  @IsString()
  successUrl?: string;

  @ApiPropertyOptional({ description: 'URL de retorno si el cliente cancela en Stripe' })
  @IsOptional()
  @IsString()
  cancelUrl?: string;
}

export class CheckoutResponseDto {
  @ApiProperty()
  orderId!: string;

  @ApiProperty()
  orderNumber!: string;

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

  @ApiProperty()
  reservationExpiresAt!: string;

  @ApiPropertyOptional({ description: 'Stripe client secret for Elements confirmation' })
  clientSecret?: string;

  @ApiPropertyOptional({ description: 'Stripe Hosted Checkout URL for redirection' })
  checkoutUrl?: string;

  @ApiPropertyOptional({ description: 'Stripe Checkout Session ID' })
  stripeSessionId?: string;
}
