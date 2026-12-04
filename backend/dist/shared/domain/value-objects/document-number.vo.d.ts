export declare enum DocumentType {
    DNI = "DNI",
    RUC = "RUC",
    CE = "CE",
    PASAPORTE = "PASAPORTE"
}
export declare class DocumentNumber {
    private readonly type;
    private readonly value;
    constructor(type: string, number: string);
    getType(): DocumentType;
    getValue(): string;
    toString(): string;
}
