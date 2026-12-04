export declare class InventoryEntity {
    readonly productId: bigint;
    private _stock;
    private _reservedStock;
    private _minimumStock;
    constructor(productId: bigint, _stock: number, _reservedStock: number, _minimumStock: number);
    get stock(): number;
    get reservedStock(): number;
    get minimumStock(): number;
    get availableStock(): number;
    canReserve(quantity: number): boolean;
    ensureAvailability(quantity: number): void;
    isLowStock(): boolean;
}
