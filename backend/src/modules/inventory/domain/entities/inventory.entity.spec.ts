import { describe, expect, it } from 'vitest';
import { InventoryEntity } from './inventory.entity';

describe('InventoryEntity', () => {
  it('should calculate available stock correctly', () => {
    const inv = new InventoryEntity(1n, 50, 10, 5);
    expect(inv.availableStock).toBe(40);
    expect(inv.isLowStock()).toBe(false);
  });

  it('should flag low stock when available stock <= minimum stock', () => {
    const inv = new InventoryEntity(1n, 14, 10, 5); // available: 4 <= 5
    expect(inv.isLowStock()).toBe(true);
  });

  it('should validate reservation availability with canReserve and ensureAvailability', () => {
    const inv = new InventoryEntity(1n, 20, 5, 2); // available: 15
    expect(inv.canReserve(10)).toBe(true);
    expect(inv.canReserve(16)).toBe(false);
    expect(() => inv.ensureAvailability(16)).toThrow();
  });
});
