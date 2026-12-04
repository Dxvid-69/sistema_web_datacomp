import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CreatePurchaseRequestDto, PurchaseResponseDto } from '../../presentation/dto/purchases.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { Money } from '../../../../shared/domain/value-objects/money.vo';

@Injectable()
export class PurchasesService {
  constructor(private readonly prisma: PrismaService) {}

  async createPurchase(dto: CreatePurchaseRequestDto, userId: bigint): Promise<PurchaseResponseDto> {
    const existing = await this.prisma.purchase.findUnique({ where: { number: dto.number.trim() } });
    if (existing) {
      throw new ConflictException(`Ya existe una orden de compra con el número '${dto.number}'.`);
    }

    const supplierId = BigInt(dto.supplierId);
    const supplier = await this.prisma.supplier.findUnique({ where: { id: supplierId } });
    if (!supplier) throw new NotFoundException('Proveedor no encontrado.');

    // Calculate totals
    let subtotalCents = 0;
    const itemsData = dto.items.map((item) => {
      const pId = BigInt(item.productId);
      const lineCost = new Money(item.unitCost).multiply(item.quantity);
      subtotalCents += lineCost.cents;
      return {
        productId: pId,
        quantity: item.quantity,
        unitCost: new Prisma.Decimal(item.unitCost),
      };
    });

    const subtotal = Money.fromCents(subtotalCents);
    const tax = subtotal.percentage(18); // 18% IGV
    const total = subtotal.add(tax);

    const purchase = await this.prisma.purchase.create({
      data: {
        number: dto.number.trim(),
        supplierId,
        userId,
        currency: 'PEN',
        subtotal: new Prisma.Decimal(subtotal.toString()),
        tax: new Prisma.Decimal(tax.toString()),
        total: new Prisma.Decimal(total.toString()),
        status: 'PENDIENTE',
        note: dto.note?.trim(),
        documentUrl: dto.documentUrl?.trim(),
        details: {
          create: itemsData,
        },
      },
      include: {
        supplier: true,
        details: { include: { product: true } },
      },
    });

    return this.toResponse(purchase);
  }

  async receivePurchase(purchaseId: bigint): Promise<PurchaseResponseDto> {
    return this.prisma.$transaction(
      async (tx) => {
        // 1. Lock purchase FOR UPDATE
        const purchaseRows: any[] = await tx.$queryRaw`
          SELECT * FROM compras WHERE id = ${purchaseId} FOR UPDATE
        `;
        if (!purchaseRows || purchaseRows.length === 0) {
          throw new NotFoundException(`Orden de compra ${purchaseId.toString()} no encontrada.`);
        }

        const purchase = purchaseRows[0];
        if (purchase.estado !== 'PENDIENTE') {
          throw new ConflictException(
            `La orden de compra no se encuentra en estado PENDIENTE (Estado actual: ${purchase.estado}). No se puede recibir repetidamente.`,
          );
        }

        // Get details
        const details = await tx.purchaseDetail.findMany({
          where: { purchaseId },
          include: { product: true },
          orderBy: { productId: 'asc' }, // Anti-deadlock: ascending lock order
        });

        // 2. Lock and update inventarios for each product in ascending order
        for (const d of details) {
          const invRows: any[] = await tx.$queryRaw`
            SELECT * FROM inventarios WHERE producto_id = ${d.productId} FOR UPDATE
          `;
          if (!invRows || invRows.length === 0) {
            throw new NotFoundException(`Inventario para el producto ${d.productId.toString()} no encontrado.`);
          }

          const inv = invRows[0];
          const stockBefore = inv.stock_actual;
          const stockAfter = stockBefore + d.quantity;
          const reserved = inv.stock_reservado;

          // Increment stock
          await tx.inventory.update({
            where: { productId: d.productId },
            data: { stock: stockAfter },
          });

          // Insert movimiento_inventario ENTRADA
          await tx.inventoryMovement.create({
            data: {
              productId: d.productId,
              purchaseId,
              type: 'ENTRADA',
              quantity: d.quantity,
              stockBefore,
              stockAfter,
              reservedBefore: reserved,
              reservedAfter: reserved,
              reason: `Recepción de orden de compra ${purchase.numero}`,
              userId: purchase.usuario_id,
            },
          });
        }

        // 3. Mark purchase as RECIBIDA with received_at
        const updated = await tx.purchase.update({
          where: { id: purchaseId },
          data: {
            status: 'RECIBIDA',
            receivedAt: new Date(),
          },
          include: {
            supplier: true,
            details: { include: { product: true } },
          },
        });

        return this.toResponse(updated);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
    );
  }

  async cancelPurchase(purchaseId: bigint): Promise<PurchaseResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      const purchaseRows: any[] = await tx.$queryRaw`
        SELECT * FROM compras WHERE id = ${purchaseId} FOR UPDATE
      `;
      if (!purchaseRows || purchaseRows.length === 0) {
        throw new NotFoundException(`Orden de compra no encontrada.`);
      }

      const purchase = purchaseRows[0];
      if (purchase.estado !== 'PENDIENTE') {
        throw new ConflictException(`Solo se pueden anular compras en estado PENDIENTE.`);
      }

      const updated = await tx.purchase.update({
        where: { id: purchaseId },
        data: { status: 'ANULADA' },
        include: { supplier: true, details: { include: { product: true } } },
      });

      return this.toResponse(updated);
    });
  }

  async listPurchases(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<PurchaseResponseDto>> {
    const [total, purchases] = await Promise.all([
      this.prisma.purchase.count(),
      this.prisma.purchase.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        include: { supplier: true, details: { include: { product: true } } },
      }),
    ]);

    return {
      data: purchases.map((p) => this.toResponse(p)),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async getPurchaseById(id: bigint): Promise<PurchaseResponseDto> {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: { supplier: true, details: { include: { product: true } } },
    });
    if (!purchase) throw new NotFoundException(`Compra no encontrada.`);
    return this.toResponse(purchase);
  }

  private toResponse(p: any): PurchaseResponseDto {
    return {
      id: p.id.toString(),
      number: p.number,
      supplierId: p.supplierId.toString(),
      supplierName: p.supplier?.name || '',
      date: p.date ? p.date.toISOString().split('T')[0] : '',
      currency: p.currency,
      subtotal: p.subtotal.toString(),
      tax: p.tax.toString(),
      total: p.total.toString(),
      status: p.status,
      receivedAt: p.receivedAt ? p.receivedAt.toISOString() : null,
      details: (p.details || []).map((d: any) => ({
        id: d.id.toString(),
        productId: d.productId.toString(),
        sku: d.product?.sku || '',
        productName: d.product?.name || '',
        quantity: d.quantity,
        unitCost: d.unitCost.toString(),
        subtotal: (parseFloat(d.unitCost.toString()) * d.quantity).toFixed(2),
      })),
      createdAt: p.createdAt.toISOString(),
    };
  }
}
