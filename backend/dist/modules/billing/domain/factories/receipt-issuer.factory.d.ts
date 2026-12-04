export interface ReceiptIssuer {
    readonly receiptType: string;
    getDocumentTitle(): string;
    validateCustomerDocument(docType: string, docNumber: string, taxAddress?: string | null): void;
}
export declare class FacturaIssuer implements ReceiptIssuer {
    readonly receiptType = "FACTURA";
    getDocumentTitle(): string;
    validateCustomerDocument(docType: string, docNumber: string, taxAddress?: string | null): void;
}
export declare class BoletaIssuer implements ReceiptIssuer {
    readonly receiptType = "BOLETA";
    getDocumentTitle(): string;
    validateCustomerDocument(docType: string, docNumber: string): void;
}
export declare class NotaVentaIssuer implements ReceiptIssuer {
    readonly receiptType = "NOTA_VENTA";
    getDocumentTitle(): string;
    validateCustomerDocument(): void;
}
export declare class ReceiptIssuerFactory {
    private readonly creators;
    create(receiptType: string): ReceiptIssuer;
}
