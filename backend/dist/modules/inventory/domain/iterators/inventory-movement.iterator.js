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
exports.InventoryMovementIterator = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
let InventoryMovementIterator = class InventoryMovementIterator {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async *iterateMovements(batchSize = 200, productId) {
        let cursorId;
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
};
exports.InventoryMovementIterator = InventoryMovementIterator;
exports.InventoryMovementIterator = InventoryMovementIterator = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryMovementIterator);
//# sourceMappingURL=inventory-movement.iterator.js.map