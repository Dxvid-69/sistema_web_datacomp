/**
 * Patrón GoF: Visitor.
 * Separa algoritmos analíticos y tributarios (declaración IGV SUNAT, valorización
 * de inventario) de las estructuras de datos visitadas (pedidos, ítems de inventario).
 */
export interface BusinessAnalyticsVisitor {
  visitOrder(element: OrderAnalyticsElement): void;
  visitInventoryItem(element: InventoryAnalyticsElement): void;
}

export interface AnalyticsVisitable {
  accept(visitor: BusinessAnalyticsVisitor): void;
}

export class OrderAnalyticsElement implements AnalyticsVisitable {
  constructor(
    readonly orderNumber: string,
    readonly subtotal: number,
    readonly discount: number,
    readonly tax: number,
    readonly total: number,
    readonly receiptType: 'BOLETA' | 'FACTURA',
  ) {}

  accept(visitor: BusinessAnalyticsVisitor): void {
    visitor.visitOrder(this);
  }
}

export class InventoryAnalyticsElement implements AnalyticsVisitable {
  constructor(
    readonly sku: string,
    readonly productName: string,
    readonly stock: number,
    readonly reservedStock: number,
    readonly minimumStock: number,
    readonly unitSalePrice: number,
  ) {}

  accept(visitor: BusinessAnalyticsVisitor): void {
    visitor.visitInventoryItem(this);
  }
}

/**
 * Concrete Visitor 1: Consolidación fiscal SUNAT (IGV, Base Imponible, Boletas vs Facturas).
 */
export class TaxDeclarationVisitor implements BusinessAnalyticsVisitor {
  private boletaCount = 0;
  private facturaCount = 0;
  private totalTaxableBase = 0;
  private totalIgv = 0;
  private totalGross = 0;

  visitOrder(element: OrderAnalyticsElement): void {
    if (element.receiptType === 'FACTURA') {
      this.facturaCount += 1;
    } else {
      this.boletaCount += 1;
    }
    const netBase = Math.max(0, element.total - element.tax);
    this.totalTaxableBase += netBase;
    this.totalIgv += element.tax;
    this.totalGross += element.total;
  }

  visitInventoryItem(): void {
    // No aplica para la declaración de ventas SUNAT
  }

  getReport() {
    return {
      boletaCount: this.boletaCount,
      facturaCount: this.facturaCount,
      totalDocuments: this.boletaCount + this.facturaCount,
      taxableBase: Number(this.totalTaxableBase.toFixed(2)),
      totalIgv: Number(this.totalIgv.toFixed(2)),
      totalGross: Number(this.totalGross.toFixed(2)),
    };
  }
}

/**
 * Concrete Visitor 2: Valorización contable de inventario y detección de stock crítico.
 */
export class InventoryValuationVisitor implements BusinessAnalyticsVisitor {
  private totalUnits = 0;
  private totalReservedUnits = 0;
  private totalValuation = 0;
  private readonly lowStockSkus: string[] = [];

  visitOrder(): void {
    // No aplica para valorización de almacén
  }

  visitInventoryItem(element: InventoryAnalyticsElement): void {
    this.totalUnits += element.stock;
    this.totalReservedUnits += element.reservedStock;
    this.totalValuation += element.stock * element.unitSalePrice;
    if (element.stock <= element.minimumStock) {
      this.lowStockSkus.push(element.sku);
    }
  }

  getReport() {
    return {
      totalUnits: this.totalUnits,
      totalReservedUnits: this.totalReservedUnits,
      availableUnits: Math.max(0, this.totalUnits - this.totalReservedUnits),
      totalValuation: Number(this.totalValuation.toFixed(2)),
      lowStockCount: this.lowStockSkus.length,
      lowStockSkus: [...this.lowStockSkus],
    };
  }
}
