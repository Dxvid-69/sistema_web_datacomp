export interface SendMailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}
export declare class EmailService {
    private readonly logger;
    private transporter;
    isConfigured(): boolean;
    private getTransporter;
    sendMail(options: SendMailOptions): Promise<boolean>;
    sendReceiptEmail(params: {
        to: string;
        customerName: string;
        orderNumber: string;
        receiptType: string;
        fullNumber: string;
        total: string;
        currency?: string;
    }): Promise<boolean>;
    sendPasswordResetCodeEmail(to: string, code: string): Promise<boolean>;
}
