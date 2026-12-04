import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';

export class AuditResponseDto {
  @ApiProperty()
  id!: string;

  @ApiPropertyOptional()
  userId?: string;

  @ApiPropertyOptional()
  userName?: string;

  @ApiProperty()
  entity!: string;

  @ApiProperty()
  entityId!: string;

  @ApiProperty()
  action!: string;

  @ApiPropertyOptional()
  before?: any;

  @ApiPropertyOptional()
  after?: any;

  @ApiProperty()
  createdAt!: Date;
}

export class ListAuditQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter by entity name (e.g. productos, pedidos)' })
  @IsOptional()
  @IsString()
  entity?: string;

  @ApiPropertyOptional({ description: 'Filter by action (e.g. CREACION, MODIFICACION)' })
  @IsOptional()
  @IsString()
  action?: string;
}
