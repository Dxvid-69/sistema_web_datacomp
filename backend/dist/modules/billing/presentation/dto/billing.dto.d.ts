export declare class IssueReceiptRequestDto {
    orderId: string;
    seriesId?: string;
}
export declare class VoidReceiptRequestDto {
    reason: string;
}
export declare class ReceiptItemResponseDto {
    id: string;
    productSku: string;
    description: string;
    unitMeasure: string;
    quantity: number;
    unitPrice: string;
    discount: string;
    subtotal: string;
    tax: string;
    total: string;
}
export declare class ReceiptResponseDto {
    id: string;
    orderId: string;
    orderNumber?: string;
    series: string;
    seriesType?: string;
    number: string;
    fullNumber: string;
    issuerName: string;
    issuerRuc?: string;
    issuerAddress?: string;
    issuerPhone?: string;
    issuerEmail?: string;
    customerName: string;
    customerDocumentType: string;
    customerDocument: string;
    customerAddress?: string;
    paymentMethod?: string;
    currency: string;
    subtotal: string;
    discount: string;
    tax: string;
    total: string;
    status: string;
    issuedAt: Date;
    hashCode?: string;
    items?: ReceiptItemResponseDto[];
    voidReason?: string;
    voidedAt?: Date;
}
