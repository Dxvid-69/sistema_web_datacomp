/**
 * Patrón GoF: Composite.
 * Permite tratar de manera uniforme un producto individual (Leaf) y un combo
 * o kit de hardware PC Gamer (Composite) al calcular precio, stock disponible y peso.
 */
export interface SellableItem {
  readonly sku: string;
  readonly name: string;
  getPrice(): number;
  getAvailableStock(): number;
  getTotalWeightKg(): number;
  flattenComponents(): Array<{ sku: string; name: string; quantity: number }>;
}

export class SingleProductItem implements SellableItem {
  constructor(
    readonly sku: string,
    readonly name: string,
    private readonly unitPrice: number,
    private readonly availableStock: number,
    private readonly weightKg: number = 0,
  ) {}

  getPrice(): number {
    return Number(this.unitPrice.toFixed(2));
  }

  getAvailableStock(): number {
    return Math.max(0, this.availableStock);
  }

  getTotalWeightKg(): number {
    return Number(Math.max(0, this.weightKg).toFixed(3));
  }

  flattenComponents(): Array<{ sku: string; name: string; quantity: number }> {
    return [{ sku: this.sku, name: this.name, quantity: 1 }];
  }
}

export class ProductBundleComposite implements SellableItem {
  private readonly children: Array<{ item: SellableItem; quantity: number }> = [];

  constructor(
    readonly sku: string,
    readonly name: string,
    private readonly bundleDiscountPercent: number = 0,
  ) {}

  add(item: SellableItem, quantity: number = 1): this {
    if (quantity <= 0) {
      throw new Error('La cantidad de un componente en el combo debe ser mayor a cero.');
    }
    this.children.push({ item, quantity });
    return this;
  }

  getPrice(): number {
    const rawSum = this.children.reduce(
      (sum, entry) => sum + entry.item.getPrice() * entry.quantity,
      0,
    );
    const discountFactor = 1 - Math.min(Math.max(this.bundleDiscountPercent, 0), 100) / 100;
    return Number((rawSum * discountFactor).toFixed(2));
  }

  getAvailableStock(): number {
    if (this.children.length === 0) return 0;
    return Math.min(
      ...this.children.map((entry) => Math.floor(entry.item.getAvailableStock() / entry.quantity)),
    );
  }

  getTotalWeightKg(): number {
    const total = this.children.reduce(
      (sum, entry) => sum + entry.item.getTotalWeightKg() * entry.quantity,
      0,
    );
    return Number(total.toFixed(3));
  }

  flattenComponents(): Array<{ sku: string; name: string; quantity: number }> {
    const aggregated = new Map<string, { sku: string; name: string; quantity: number }>();
    for (const entry of this.children) {
      for (const comp of entry.item.flattenComponents()) {
        const existing = aggregated.get(comp.sku);
        if (existing) {
          existing.quantity += comp.quantity * entry.quantity;
        } else {
          aggregated.set(comp.sku, {
            sku: comp.sku,
            name: comp.name,
            quantity: comp.quantity * entry.quantity,
          });
        }
      }
    }
    return Array.from(aggregated.values());
  }
}
