"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Money = void 0;
class Money {
    amountInCents;
    constructor(amount) {
        const parsed = typeof amount === 'string' ? parseFloat(amount) : amount;
        if (isNaN(parsed) || parsed < 0) {
            throw new Error(`Invalid money amount: ${amount}`);
        }
        this.amountInCents = Math.round(parsed * 100);
    }
    static fromCents(cents) {
        const m = new Money(0);
        m.amountInCents = cents;
        return m;
    }
    static zero() {
        return new Money(0);
    }
    get amount() {
        return this.amountInCents / 100;
    }
    get cents() {
        return this.amountInCents;
    }
    toString() {
        return (this.amountInCents / 100).toFixed(2);
    }
    add(other) {
        return Money.fromCents(this.amountInCents + other.amountInCents);
    }
    subtract(other) {
        if (this.amountInCents < other.amountInCents) {
            throw new Error(`Cannot subtract ${other.toString()} from ${this.toString()}: result would be negative`);
        }
        return Money.fromCents(this.amountInCents - other.amountInCents);
    }
    multiply(factor) {
        return Money.fromCents(Math.round(this.amountInCents * factor));
    }
    percentage(percent) {
        return Money.fromCents(Math.round((this.amountInCents * percent) / 100));
    }
    isGreaterThan(other) {
        return this.amountInCents > other.amountInCents;
    }
    isLessThan(other) {
        return this.amountInCents < other.amountInCents;
    }
    equals(other) {
        return this.amountInCents === other.amountInCents;
    }
}
exports.Money = Money;
//# sourceMappingURL=money.vo.js.map