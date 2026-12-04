"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryEntity = void 0;
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
class InventoryEntity {
    productId;
    _stock;
    _reservedStock;
    _minimumStock;
    constructor(productId, _stock, _reservedStock, _minimumStock) {
        this.productId = productId;
        this._stock = _stock;
        this._reservedStock = _reservedStock;
        this._minimumStock = _minimumStock;
    }
    get stock() {
        return this._stock;
    }
    get reservedStock() {
        return this._reservedStock;
    }
    get minimumStock() {
        return this._minimumStock;
    }
    get availableStock() {
        return Math.max(0, this._stock - this._reservedStock);
    }
    canReserve(quantity) {
        return Number.isSafeInteger(quantity) && quantity > 0 && quantity <= this.availableStock;
    }
    ensureAvailability(quantity) {
        if (!this.canReserve(quantity)) {
            throw new domain_exception_1.InsufficientStockException(this.productId, quantity, this.availableStock);
        }
    }
    isLowStock() {
        return this.availableStock <= this._minimumStock;
    }
}
exports.InventoryEntity = InventoryEntity;
//# sourceMappingURL=inventory.entity.js.map