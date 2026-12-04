export interface SellableItem {
    readonly sku: string;
    readonly name: string;
    getPrice(): number;
    getAvailableStock(): number;
    getTotalWeightKg(): number;
    flattenComponents(): Array<{
        sku: string;
        name: string;
        quantity: number;
    }>;
}
export declare class SingleProductItem implements SellableItem {
    readonly sku: string;
    readonly name: string;
    private readonly unitPrice;
    private readonly availableStock;
    private readonly weightKg;
    constructor(sku: string, name: string, unitPrice: number, availableStock: number, weightKg?: number);
    getPrice(): number;
    getAvailableStock(): number;
    getTotalWeightKg(): number;
    flattenComponents(): Array<{
        sku: string;
        name: string;
        quantity: number;
    }>;
}
export declare class ProductBundleComposite implements SellableItem {
    readonly sku: string;
    readonly name: string;
    private readonly bundleDiscountPercent;
    private readonly children;
    constructor(sku: string, name: string, bundleDiscountPercent?: number);
    add(item: SellableItem, quantity?: number): this;
    getPrice(): number;
    getAvailableStock(): number;
    getTotalWeightKg(): number;
    flattenComponents(): Array<{
        sku: string;
        name: string;
        quantity: number;
    }>;
}
