"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchasesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const money_vo_1 = require("../../../../shared/domain/value-objects/money.vo");
let PurchasesService = class PurchasesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createPurchase(dto, userId) {
        const existing = await this.prisma.purchase.findUnique({ where: { number: dto.number.trim() } });
        if (existing) {
            throw new common_1.ConflictException(`Ya existe una orden de compra con el número '${dto.number}'.`);
        }
        const supplierId = BigInt(dto.supplierId);
        const supplier = await this.prisma.supplier.findUnique({ where: { id: supplierId } });
        if (!supplier)
            throw new common_1.NotFoundException('Proveedor no encontrado.');
        let subtotalCents = 0;
        const itemsData = dto.items.map((item) => {
            const pId = BigInt(item.productId);
            const lineCost = new money_vo_1.Money(item.unitCost).multiply(item.quantity);
            subtotalCents += lineCost.cents;
            return {
                productId: pId,
                quantity: item.quantity,
                unitCost: new client_1.Prisma.Decimal(item.unitCost),
            };
        });
        const subtotal = money_vo_1.Money.fromCents(subtotalCents);
        const tax = subtotal.percentage(18);
        const total = subtotal.add(tax);
        const purchase = await this.prisma.purchase.create({
            data: {
                number: dto.number.trim(),
                supplierId,
                userId,
                currency: 'PEN',
                subtotal: new client_1.Prisma.Decimal(subtotal.toString()),
                tax: new client_1.Prisma.Decimal(tax.toString()),
                total: new client_1.Prisma.Decimal(total.toString()),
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
    async receivePurchase(purchaseId) {
        return this.prisma.$transaction(async (tx) => {
            const purchaseRows = await tx.$queryRaw `
          SELECT * FROM compras WHERE id = ${purchaseId} FOR UPDATE
        `;
            if (!purchaseRows || purchaseRows.length === 0) {
                throw new common_1.NotFoundException(`Orden de compra ${purchaseId.toString()} no encontrada.`);
            }
            const purchase = purchaseRows[0];
            if (purchase.estado !== 'PENDIENTE') {
                throw new common_1.ConflictException(`La orden de compra no se encuentra en estado PENDIENTE (Estado actual: ${purchase.estado}). No se puede recibir repetidamente.`);
            }
            const details = await tx.purchaseDetail.findMany({
                where: { purchaseId },
                include: { product: true },
                orderBy: { productId: 'asc' },
            });
            for (const d of details) {
                const invRows = await tx.$queryRaw `
            SELECT * FROM inventarios WHERE producto_id = ${d.productId} FOR UPDATE
          `;
                if (!invRows || invRows.length === 0) {
                    throw new common_1.NotFoundException(`Inventario para el producto ${d.productId.toString()} no encontrado.`);
                }
                const inv = invRows[0];
                const stockBefore = inv.stock_actual;
                const stockAfter = stockBefore + d.quantity;
                const reserved = inv.stock_reservado;
                await tx.inventory.update({
                    where: { productId: d.productId },
                    data: { stock: stockAfter },
                });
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
        }, { isolationLevel: client_1.Prisma.TransactionIsolationLevel.ReadCommitted });
    }
    async cancelPurchase(purchaseId) {
        return this.prisma.$transaction(async (tx) => {
            const purchaseRows = await tx.$queryRaw `
        SELECT * FROM compras WHERE id = ${purchaseId} FOR UPDATE
      `;
            if (!purchaseRows || purchaseRows.length === 0) {
                throw new common_1.NotFoundException(`Orden de compra no encontrada.`);
            }
            const purchase = purchaseRows[0];
            if (purchase.estado !== 'PENDIENTE') {
                throw new common_1.ConflictException(`Solo se pueden anular compras en estado PENDIENTE.`);
            }
            const updated = await tx.purchase.update({
                where: { id: purchaseId },
                data: { status: 'ANULADA' },
                include: { supplier: true, details: { include: { product: true } } },
            });
            return this.toResponse(updated);
        });
    }
    async listPurchases(pagination) {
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
    async getPurchaseById(id) {
        const purchase = await this.prisma.purchase.findUnique({
            where: { id },
            include: { supplier: true, details: { include: { product: true } } },
        });
        if (!purchase)
            throw new common_1.NotFoundException(`Compra no encontrada.`);
        return this.toResponse(purchase);
    }
    toResponse(p) {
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
            details: (p.details || []).map((d) => ({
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
};
exports.PurchasesService = PurchasesService;
exports.PurchasesService = PurchasesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PurchasesService);
//# sourceMappingURL=purchases.service.js.map