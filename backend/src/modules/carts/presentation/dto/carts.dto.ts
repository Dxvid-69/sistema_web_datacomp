import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class AddCartItemRequestDto {
  @ApiProperty({ description: 'ID of the product to add' })
  @IsNotEmpty()
  @IsString()
  productId!: string;

  @ApiProperty({ description: 'Quantity to add', minimum: 1, maximum: 99, default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;
}

export class UpdateCartItemRequestDto {
  @ApiProperty({ description: 'New quantity for the item', minimum: 1, maximum: 99 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;
}

export class MergeCartRequestDto {
  @ApiProperty({ description: 'Guest cart token to merge into customer cart' })
  @IsNotEmpty()
  @IsString()
  guestToken!: string;
}

export class CartItemResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  productId!: string;

  @ApiProperty()
  productName!: string;

  @ApiProperty()
  sku!: string;

  @ApiPropertyOptional()
  imagen_url?: string | null;

  @ApiPropertyOptional()
  mainImageUrl?: string;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  unitPrice!: string;

  @ApiProperty()
  discountPercentage!: number;

  @ApiProperty()
  discountAmount!: string;

  @ApiProperty()
  totalPrice!: string;

  @ApiProperty()
  availableStock!: number;
}

export class CartSummaryResponseDto {
  @ApiProperty()
  id!: string;

  @ApiPropertyOptional()
  guestToken?: string;

  @ApiProperty()
  status!: string;

  @ApiProperty({ type: [CartItemResponseDto] })
  items!: CartItemResponseDto[];

  @ApiProperty()
  totalItems!: number;

  @ApiProperty()
  subtotal!: string;

  @ApiProperty()
  productDiscount!: string;

  @ApiProperty()
  couponDiscount!: string;

  @ApiProperty()
  totalDiscount!: string;

  @ApiProperty()
  total!: string;

  @ApiProperty()
  includedTax!: string;
}
