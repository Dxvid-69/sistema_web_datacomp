import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';

export interface InventoryMovementRecord {
  id: string;
  productId: string;
  type: string;
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  reservedBefore: number;
  reservedAfter: number;
  reason: string | null;
  createdAt: string;
}

/**
 * Patrón GoF: Iterator.
 * Recorre el Kardex completo de movimientos de inventario mediante un generador
 * asíncrono basado en cursor (`id`), garantizando uso de memoria constante O(1)
 * para exportaciones masivas o auditorías contables.
 */
@Injectable()
export class InventoryMovementIterator {
  constructor(private readonly prisma: PrismaService) {}

  async *iterateMovements(
    batchSize: number = 200,
    productId?: bigint,
  ): AsyncGenerator<InventoryMovementRecord, void, unknown> {
    let cursorId: bigint | undefined;
    const safeBatchSize = Math.min(Math.max(batchSize, 10), 1000);

    while (true) {
      const batch = await this.prisma.inventoryMovement.findMany({
        where: productId ? { productId } : undefined,
        take: safeBatchSize,
        ...(cursorId ? { skip: 1, cursor: { id: cursorId } } : {}),
        orderBy: { id: 'asc' },
      });

      if (batch.length === 0) {
        break;
      }

      for (const m of batch) {
        yield {
          id: m.id.toString(),
          productId: m.productId.toString(),
          type: m.type,
          quantity: m.quantity,
          stockBefore: m.stockBefore,
          stockAfter: m.stockAfter,
          reservedBefore: m.reservedBefore,
          reservedAfter: m.reservedAfter,
          reason: m.reason,
          createdAt: m.createdAt.toISOString(),
        };
      }

      cursorId = batch[batch.length - 1].id;
      if (batch.length < safeBatchSize) {
        break;
      }
    }
  }
}
