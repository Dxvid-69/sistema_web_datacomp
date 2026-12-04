"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryValuationVisitor = exports.TaxDeclarationVisitor = exports.InventoryAnalyticsElement = exports.OrderAnalyticsElement = void 0;
class OrderAnalyticsElement {
    orderNumber;
    subtotal;
    discount;
    tax;
    total;
    receiptType;
    constructor(orderNumber, subtotal, discount, tax, total, receiptType) {
        this.orderNumber = orderNumber;
        this.subtotal = subtotal;
        this.discount = discount;
        this.tax = tax;
        this.total = total;
        this.receiptType = receiptType;
    }
    accept(visitor) {
        visitor.visitOrder(this);
    }
}
exports.OrderAnalyticsElement = OrderAnalyticsElement;
class InventoryAnalyticsElement {
    sku;
    productName;
    stock;
    reservedStock;
    minimumStock;
    unitSalePrice;
    constructor(sku, productName, stock, reservedStock, minimumStock, unitSalePrice) {
        this.sku = sku;
        this.productName = productName;
        this.stock = stock;
        this.reservedStock = reservedStock;
        this.minimumStock = minimumStock;
        this.unitSalePrice = unitSalePrice;
    }
    accept(visitor) {
        visitor.visitInventoryItem(this);
    }
}
exports.InventoryAnalyticsElement = InventoryAnalyticsElement;
class TaxDeclarationVisitor {
    boletaCount = 0;
    facturaCount = 0;
    totalTaxableBase = 0;
    totalIgv = 0;
    totalGross = 0;
    visitOrder(element) {
        if (element.receiptType === 'FACTURA') {
            this.facturaCount += 1;
        }
        else {
            this.boletaCount += 1;
        }
        const netBase = Math.max(0, element.total - element.tax);
        this.totalTaxableBase += netBase;
        this.totalIgv += element.tax;
        this.totalGross += element.total;
    }
    visitInventoryItem() {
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
exports.TaxDeclarationVisitor = TaxDeclarationVisitor;
class InventoryValuationVisitor {
    totalUnits = 0;
    totalReservedUnits = 0;
    totalValuation = 0;
    lowStockSkus = [];
    visitOrder() {
    }
    visitInventoryItem(element) {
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
exports.InventoryValuationVisitor = InventoryValuationVisitor;
//# sourceMappingURL=business-analytics.visitor.js.map