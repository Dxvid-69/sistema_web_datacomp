import { PrismaService } from '../../../infrastructure/database/prisma.service';
import { ReserveStockCommand, StockReservationPort } from '../application/ports/outbound/stock-reservation.port';
export declare class PrismaStockReservationAdapter implements StockReservationPort {
    private readonly prisma;
    constructor(prisma: PrismaService);
    reserve(c: ReserveStockCommand, client?: any): Promise<void>;
    consume(orderId: bigint, productId: bigint, client?: any): Promise<void>;
    release(orderId: bigint, productId: bigint, client?: any): Promise<void>;
    expire(orderId: bigint, productId: bigint, client?: any): Promise<void>;
    private close;
}
