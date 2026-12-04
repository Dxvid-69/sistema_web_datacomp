import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';

export class CreateReviewRequestDto {
  @ApiProperty({ description: 'ID of the product to review' })
  @IsNotEmpty()
  @IsString()
  productId!: string;

  @ApiPropertyOptional({ description: 'Order detail ID for verified purchase' })
  @IsOptional()
  @IsString()
  orderDetailId?: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiPropertyOptional({ example: 'Excelente tarjeta de video' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ example: 'Rendimiento sobresaliente en 1440p y temperaturas muy bajas.' })
  @IsNotEmpty()
  @IsString()
  comment!: string;
}

export class ModerateReviewRequestDto {
  @ApiProperty({ enum: ['PUBLICADA', 'RECHAZADA'] })
  @IsNotEmpty()
  @IsString()
  status!: 'PUBLICADA' | 'RECHAZADA';
}

export class ReviewResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  productId!: string;

  @ApiProperty()
  customerName!: string;

  @ApiProperty()
  isVerifiedPurchase!: boolean;

  @ApiProperty()
  rating!: number;

  @ApiPropertyOptional()
  title?: string;

  @ApiProperty()
  comment!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  createdAt!: Date;
}

export class ListReviewsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by moderation status (admin only)' })
  @IsOptional()
  @IsString()
  status?: string;
}
