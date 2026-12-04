export declare class Money {
    private readonly amountInCents;
    constructor(amount: number | string);
    static fromCents(cents: number): Money;
    static zero(): Money;
    get amount(): number;
    get cents(): number;
    toString(): string;
    add(other: Money): Money;
    subtract(other: Money): Money;
    multiply(factor: number): Money;
    percentage(percent: number): Money;
    isGreaterThan(other: Money): boolean;
    isLessThan(other: Money): boolean;
    equals(other: Money): boolean;
}
