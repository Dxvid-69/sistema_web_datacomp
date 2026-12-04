import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, NotEquals } from 'class-validator';

export class AdjustStockRequestDto {
  @ApiProperty({ example: 5, description: 'Cambio en stock: positivo aumenta, negativo disminuye' })
  @IsInt()
  @NotEquals(0, { message: 'La cantidad de ajuste no puede ser 0' })
  quantityChange!: number;

  @ApiProperty({ example: 'Inventario físico anual verificado en anaquel A-3' })
  @IsString()
  @IsNotEmpty({ message: 'El motivo del ajuste es obligatorio' })
  reason!: string;
}

export class InventoryResponseDto {
  @ApiProperty({ example: '1' })
  productId!: string;

  @ApiProperty({ example: 'LAP-ASUS-001' })
  sku!: string;

  @ApiProperty({ example: 'Laptop ASUS ROG Strix G16' })
  productName!: string;

  @ApiProperty({ example: 15 })
  stock!: number;

  @ApiProperty({ example: 2 })
  reservedStock!: number;

  @ApiProperty({ example: 13 })
  availableStock!: number;

  @ApiProperty({ example: 2 })
  minimumStock!: number;

  @ApiProperty({ example: false })
  isLowStock!: boolean;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  updatedAt!: string;
}

export class InventoryMovementResponseDto {
  @ApiProperty({ example: '1' })
  id!: string;

  @ApiProperty({ example: '1' })
  productId!: string;

  @ApiProperty({ example: 'ENTRADA', enum: ['ENTRADA', 'SALIDA', 'AJUSTE', 'RESERVA', 'LIBERACION'] })
  type!: string;

  @ApiProperty({ example: 10 })
  quantity!: number;

  @ApiProperty({ example: 5 })
  stockBefore!: number;

  @ApiProperty({ example: 15 })
  stockAfter!: number;

  @ApiProperty({ example: 0 })
  reservedBefore!: number;

  @ApiProperty({ example: 0 })
  reservedAfter!: number;

  @ApiProperty({ example: 'Recepción de compra C-001', nullable: true })
  reason!: string | null;

  @ApiProperty({ example: '2026-11-27T10:00:00.000Z' })
  createdAt!: string;
}
