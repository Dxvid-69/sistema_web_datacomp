export declare class PurchaseItemInputDto {
    productId: string;
    quantity: number;
    unitCost: number;
}
export declare class CreatePurchaseRequestDto {
    supplierId: string;
    number: string;
    items: PurchaseItemInputDto[];
    note?: string;
    documentUrl?: string;
}
export declare class PurchaseDetailResponseDto {
    id: string;
    productId: string;
    sku: string;
    productName: string;
    quantity: number;
    unitCost: string;
    subtotal: string;
}
export declare class PurchaseResponseDto {
    id: string;
    number: string;
    supplierId: string;
    supplierName: string;
    date: string;
    currency: string;
    subtotal: string;
    tax: string;
    total: string;
    status: string;
    receivedAt: string | null;
    details: PurchaseDetailResponseDto[];
    createdAt: string;
}
