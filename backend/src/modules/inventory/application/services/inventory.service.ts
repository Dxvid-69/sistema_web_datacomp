import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { AdjustStockRequestDto, InventoryMovementResponseDto, InventoryResponseDto } from '../../presentation/dto/inventory.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { InventoryEntity } from '../../domain/entities/inventory.entity';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';

@Injectable()
export class InventoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: DomainEventBus,
  ) {}

  async getInventory(productId: bigint): Promise<InventoryResponseDto> {
    const inv = await this.prisma.inventory.findUnique({
      where: { productId },
      include: { product: true },
    });
    if (!inv) throw new NotFoundException(`Inventario para el producto ${productId.toString()} no encontrado.`);
    return this.toResponse(inv);
  }

  async listInventory(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<InventoryResponseDto>> {
    const [total, items] = await Promise.all([
      this.prisma.inventory.count(),
      this.prisma.inventory.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: [{ product: { createdAt: 'desc' } }, { productId: 'desc' }],
        include: { product: true },
      }),
    ]);

    return {
      data: items.map((i) => this.toResponse(i)),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async adjustStock(productId: bigint, dto: AdjustStockRequestDto, userId?: bigint): Promise<InventoryResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      // 1. Lock inventory row FOR UPDATE
      const invRows: any[] = await tx.$queryRaw`
        SELECT * FROM inventarios WHERE producto_id = ${productId} FOR UPDATE
      `;
      if (!invRows || invRows.length === 0) {
        throw new NotFoundException(`Inventario para el producto ${productId.toString()} no encontrado.`);
      }

      const current = invRows[0];
      const stockBefore = current.stock_actual;
      const reservedBefore = current.stock_reservado;
      const stockAfter = stockBefore + dto.quantityChange;

      if (stockAfter < 0) {
        throw new BadRequestException(`El ajuste resultaría en un stock negativo (${stockAfter}).`);
      }
      if (stockAfter < reservedBefore) {
        throw new BadRequestException(
          `El ajuste dejaría el stock (${stockAfter}) por debajo del stock actualmente reservado (${reservedBefore}).`,
        );
      }

      // 2. Update inventarios
      const updated = await tx.inventory.update({
        where: { productId },
        data: { stock: stockAfter },
        include: { product: true },
      });

      // 3. Register movimiento_inventario
      await tx.inventoryMovement.create({
        data: {
          productId,
          type: 'AJUSTE',
          quantity: dto.quantityChange,
          stockBefore,
          stockAfter,
          reservedBefore,
          reservedAfter: reservedBefore,
          reason: dto.reason.trim(),
          userId: userId || null,
        },
      });

      return updated;
    }).then((updated) => {
      this.eventBus.publish('inventory.updated', {
        productId: updated.productId.toString(),
        stock: updated.stock,
      });
      if (updated.stock <= updated.minimumStock) {
        this.eventBus.publish('stock.low', {
          productId: updated.productId.toString(),
          sku: updated.product.sku,
          productName: updated.product.name,
          stock: updated.stock,
          minimumStock: updated.minimumStock,
        });
      }
      return this.toResponse(updated);
    });
  }

  async listMovements(
    productId: bigint,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResponseDto<InventoryMovementResponseDto>> {
    const [total, movements] = await Promise.all([
      this.prisma.inventoryMovement.count({ where: { productId } }),
      this.prisma.inventoryMovement.findMany({
        where: { productId },
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: movements.map((m) => ({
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
      })),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async listAllMovements(pagination: PaginationQueryDto) {
    const [total, movements] = await Promise.all([
      this.prisma.inventoryMovement.count(),
      this.prisma.inventoryMovement.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, sku: true, name: true } },
          user: { select: { name: true } },
        },
      }),
    ]);

    return {
      data: movements.map((m) => ({
        id: m.id.toString(),
        productId: m.productId.toString(),
        productSku: m.product?.sku ?? '',
        productName: m.product?.name ?? '',
        purchaseId: m.purchaseId?.toString() ?? null,
        orderId: m.orderId?.toString() ?? null,
        type: m.type,
        quantity: m.quantity,
        stockBefore: m.stockBefore,
        stockAfter: m.stockAfter,
        reservedBefore: m.reservedBefore,
        reservedAfter: m.reservedAfter,
        reason: m.reason,
        userName: m.user?.name ?? 'Sistema',
        createdAt: m.createdAt.toISOString(),
      })),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  private toResponse(inv: any): InventoryResponseDto {
    const entity = new InventoryEntity(inv.productId, inv.stock, inv.reservedStock, inv.minimumStock);
    return {
      productId: inv.productId.toString(),
      sku: inv.product?.sku || '',
      productName: inv.product?.name || '',
      stock: entity.stock,
      reservedStock: entity.reservedStock,
      availableStock: entity.availableStock,
      minimumStock: entity.minimumStock,
      isLowStock: entity.isLowStock(),
      updatedAt: inv.updatedAt.toISOString(),
      createdAt: inv.product?.createdAt?.toISOString?.() ?? inv.updatedAt.toISOString(),
    } as any;
  }
}
