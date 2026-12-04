import { describe, expect, it } from 'vitest';
import { Money } from './money.vo';

describe('Money Value Object', () => {
  it('should create money from float without precision loss', () => {
    const m = new Money(19.99);
    expect(m.cents).toBe(1999);
    expect(m.amount).toBe(19.99);
    expect(m.toString()).toBe('19.99');
  });

  it('should perform exact addition and subtraction', () => {
    const a = new Money(10.5);
    const b = new Money(5.25);
    const sum = a.add(b);
    const diff = a.subtract(b);

    expect(sum.amount).toBe(15.75);
    expect(diff.amount).toBe(5.25);
  });

  it('should calculate integer percentage correctly', () => {
    const total = new Money(100);
    const discount = total.percentage(15);
    expect(discount.amount).toBe(15);

    const price = new Money(149.9);
    const disc2 = price.percentage(10);
    expect(disc2.amount).toBe(14.99);
  });

  it('should throw error when subtracting to negative money', () => {
    const a = new Money(10);
    const b = new Money(20);
    expect(() => a.subtract(b)).toThrow();
  });
});
