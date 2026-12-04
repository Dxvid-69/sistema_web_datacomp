export interface BusinessAnalyticsVisitor {
    visitOrder(element: OrderAnalyticsElement): void;
    visitInventoryItem(element: InventoryAnalyticsElement): void;
}
export interface AnalyticsVisitable {
    accept(visitor: BusinessAnalyticsVisitor): void;
}
export declare class OrderAnalyticsElement implements AnalyticsVisitable {
    readonly orderNumber: string;
    readonly subtotal: number;
    readonly discount: number;
    readonly tax: number;
    readonly total: number;
    readonly receiptType: 'BOLETA' | 'FACTURA';
    constructor(orderNumber: string, subtotal: number, discount: number, tax: number, total: number, receiptType: 'BOLETA' | 'FACTURA');
    accept(visitor: BusinessAnalyticsVisitor): void;
}
export declare class InventoryAnalyticsElement implements AnalyticsVisitable {
    readonly sku: string;
    readonly productName: string;
    readonly stock: number;
    readonly reservedStock: number;
    readonly minimumStock: number;
    readonly unitSalePrice: number;
    constructor(sku: string, productName: string, stock: number, reservedStock: number, minimumStock: number, unitSalePrice: number);
    accept(visitor: BusinessAnalyticsVisitor): void;
}
export declare class TaxDeclarationVisitor implements BusinessAnalyticsVisitor {
    private boletaCount;
    private facturaCount;
    private totalTaxableBase;
    private totalIgv;
    private totalGross;
    visitOrder(element: OrderAnalyticsElement): void;
    visitInventoryItem(): void;
    getReport(): {
        boletaCount: number;
        facturaCount: number;
        totalDocuments: number;
        taxableBase: number;
        totalIgv: number;
        totalGross: number;
    };
}
export declare class InventoryValuationVisitor implements BusinessAnalyticsVisitor {
    private totalUnits;
    private totalReservedUnits;
    private totalValuation;
    private readonly lowStockSkus;
    visitOrder(): void;
    visitInventoryItem(element: InventoryAnalyticsElement): void;
    getReport(): {
        totalUnits: number;
        totalReservedUnits: number;
        availableUnits: number;
        totalValuation: number;
        lowStockCount: number;
        lowStockSkus: string[];
    };
}
