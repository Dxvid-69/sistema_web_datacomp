export declare class AdjustStockRequestDto {
    quantityChange: number;
    reason: string;
}
export declare class InventoryResponseDto {
    productId: string;
    sku: string;
    productName: string;
    stock: number;
    reservedStock: number;
    availableStock: number;
    minimumStock: number;
    isLowStock: boolean;
    updatedAt: string;
}
export declare class InventoryMovementResponseDto {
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
