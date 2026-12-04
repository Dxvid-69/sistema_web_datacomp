import { InsufficientStockException } from '../../../../shared/domain/exceptions/domain.exception';

export class InventoryEntity {
  constructor(
    public readonly productId: bigint,
    private _stock: number,
    private _reservedStock: number,
    private _minimumStock: number,
  ) {}

  get stock(): number {
    return this._stock;
  }

  get reservedStock(): number {
    return this._reservedStock;
  }

  get minimumStock(): number {
    return this._minimumStock;
  }

  get availableStock(): number {
    return Math.max(0, this._stock - this._reservedStock);
  }

  canReserve(quantity: number): boolean {
    return Number.isSafeInteger(quantity) && quantity > 0 && quantity <= this.availableStock;
  }

  ensureAvailability(quantity: number): void {
    if (!this.canReserve(quantity)) {
      throw new InsufficientStockException(this.productId, quantity, this.availableStock);
    }
  }

  isLowStock(): boolean {
    return this.availableStock <= this._minimumStock;
  }
}
