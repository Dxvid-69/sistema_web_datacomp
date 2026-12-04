export interface ReserveStockCommand {
    orderId: bigint;
    productId: bigint;
    quantity: number;
    expiresAt: Date;
}
export interface StockReservationPort {
    reserve(command: ReserveStockCommand, client?: any): Promise<void>;
    consume(orderId: bigint, productId: bigint, client?: any): Promise<void>;
    release(orderId: bigint, productId: bigint, client?: any): Promise<void>;
    expire(orderId: bigint, productId: bigint, client?: any): Promise<void>;
}
export declare const STOCK_RESERVATION_PORT: unique symbol;
