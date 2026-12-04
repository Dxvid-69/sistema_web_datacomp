export declare class Email {
    private readonly value;
    constructor(email: string);
    getValue(): string;
    equals(other: Email): boolean;
    toString(): string;
}
