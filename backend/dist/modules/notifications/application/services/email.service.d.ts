import { ReceiptPdfData, ReceiptPdfService } from './receipt-pdf.service';
export interface MailAttachment {
    filename: string;
    content: string | Buffer;
    contentType?: string;
}
export interface SendMailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
    attachments?: MailAttachment[];
}
export interface ReceiptEmailItem {
    description: string;
    quantity: number;
    unitPrice: string;
    subtotal: string;
    total: string;
}
export interface SendReceiptEmailParams {
    to: string;
    customerName: string;
    customerDocumentType?: string;
    customerDocument?: string;
    customerAddress?: string;
    issuerName?: string;
    issuerRuc?: string;
    issuerAddress?: string;
    orderNumber: string;
    receiptType: string;
    fullNumber: string;
    issuedAt?: Date | string;
    paymentMethod?: string;
    subtotal: string;
    discount?: string;
    tax: string;
    total: string;
    currency?: string;
    items?: ReceiptEmailItem[];
}
export declare class EmailService {
    private readonly receiptPdfService;
    private readonly logger;
    private transporter;
    constructor(receiptPdfService: ReceiptPdfService);
    isConfigured(): boolean;
    private getTransporter;
    sendMail(options: SendMailOptions): Promise<boolean>;
    sendReceiptEmail(params: {
        to: string;
        receipt: ReceiptPdfData;
    }): Promise<boolean>;
    private escapeHtml;
    sendPasswordResetCodeEmail(to: string, code: string): Promise<boolean>;
}
