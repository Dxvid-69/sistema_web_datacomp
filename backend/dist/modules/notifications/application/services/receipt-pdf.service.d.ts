export interface ReceiptPdfItem {
    description: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    total: number;
    unitMeasure?: string;
}
export interface ReceiptPdfData {
    fullNumber: string;
    seriesCode: string;
    number: number;
    receiptType: string;
    orderNumber: string;
    issuerName?: string;
    issuerRuc?: string;
    issuerAddress?: string;
    issuerPhone?: string;
    issuerEmail?: string;
    customerName: string;
    customerDocumentType?: string;
    customerDocument?: string;
    customerAddress?: string;
    paymentMethod?: string;
    issuedAt?: Date | string;
    currency?: string;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    status?: string;
    voidReason?: string;
    hashCode?: string;
    items: ReceiptPdfItem[];
}
export declare class ReceiptPdfService {
    private readonly logger;
    private cachedLogoDataUrl;
    generateReceiptPdf(data: ReceiptPdfData): Promise<Buffer>;
    private resolveChromiumPath;
    private getLogoDataUrl;
    private escapeHtml;
    private formatMoney;
    private formatEmissionDate;
    private convertChunk;
    private numeroALetras;
    private buildFallbackHash;
    buildExactA4Html(data: ReceiptPdfData): string;
}
