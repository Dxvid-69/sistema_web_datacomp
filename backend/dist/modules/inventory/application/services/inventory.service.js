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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const inventory_entity_1 = require("../../domain/entities/inventory.entity");
const domain_event_bus_service_1 = require("../../../../shared/application/events/domain-event-bus.service");
let InventoryService = class InventoryService {
    prisma;
    eventBus;
    constructor(prisma, eventBus) {
        this.prisma = prisma;
        this.eventBus = eventBus;
    }
    async getInventory(productId) {
        const inv = await this.prisma.inventory.findUnique({
            where: { productId },
            include: { product: true },
        });
        if (!inv)
            throw new common_1.NotFoundException(`Inventario para el producto ${productId.toString()} no encontrado.`);
        return this.toResponse(inv);
    }
    async listInventory(pagination) {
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
    async adjustStock(productId, dto, userId) {
        return this.prisma.$transaction(async (tx) => {
            const invRows = await tx.$queryRaw `
        SELECT * FROM inventarios WHERE producto_id = ${productId} FOR UPDATE
      `;
            if (!invRows || invRows.length === 0) {
                throw new common_1.NotFoundException(`Inventario para el producto ${productId.toString()} no encontrado.`);
            }
            const current = invRows[0];
            const stockBefore = current.stock_actual;
            const reservedBefore = current.stock_reservado;
            const stockAfter = stockBefore + dto.quantityChange;
            if (stockAfter < 0) {
                throw new common_1.BadRequestException(`El ajuste resultaría en un stock negativo (${stockAfter}).`);
            }
            if (stockAfter < reservedBefore) {
                throw new common_1.BadRequestException(`El ajuste dejaría el stock (${stockAfter}) por debajo del stock actualmente reservado (${reservedBefore}).`);
            }
            const updated = await tx.inventory.update({
                where: { productId },
                data: { stock: stockAfter },
                include: { product: true },
            });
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
    async listMovements(productId, pagination) {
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
    async listAllMovements(pagination) {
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
    toResponse(inv) {
        const entity = new inventory_entity_1.InventoryEntity(inv.productId, inv.stock, inv.reservedStock, inv.minimumStock);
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
        };
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        domain_event_bus_service_1.DomainEventBus])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map