export class Money {
  private readonly amountInCents: number;

  constructor(amount: number | string) {
    const parsed = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(parsed) || parsed < 0) {
      throw new Error(`Invalid money amount: ${amount}`);
    }
    this.amountInCents = Math.round(parsed * 100);
  }

  static fromCents(cents: number): Money {
    const m = new Money(0);
    (m as any).amountInCents = cents;
    return m;
  }

  static zero(): Money {
    return new Money(0);
  }

  get amount(): number {
    return this.amountInCents / 100;
  }

  get cents(): number {
    return this.amountInCents;
  }

  toString(): string {
    return (this.amountInCents / 100).toFixed(2);
  }

  add(other: Money): Money {
    return Money.fromCents(this.amountInCents + other.amountInCents);
  }

  subtract(other: Money): Money {
    if (this.amountInCents < other.amountInCents) {
      throw new Error(`Cannot subtract ${other.toString()} from ${this.toString()}: result would be negative`);
    }
    return Money.fromCents(this.amountInCents - other.amountInCents);
  }

  multiply(factor: number): Money {
    return Money.fromCents(Math.round(this.amountInCents * factor));
  }

  percentage(percent: number): Money {
    return Money.fromCents(Math.round((this.amountInCents * percent) / 100));
  }

  isGreaterThan(other: Money): boolean {
    return this.amountInCents > other.amountInCents;
  }

  isLessThan(other: Money): boolean {
    return this.amountInCents < other.amountInCents;
  }

  equals(other: Money): boolean {
    return this.amountInCents === other.amountInCents;
  }
}
