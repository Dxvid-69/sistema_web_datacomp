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
export declare class InventoryMovementIterator {
    private readonly prisma;
    constructor(prisma: PrismaService);
    iterateMovements(batchSize?: number, productId?: bigint): AsyncGenerator<InventoryMovementRecord, void, unknown>;
}
