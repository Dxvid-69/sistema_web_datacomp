export declare class RefundRequestDto {
    amount: number;
    reason?: string;
}
export declare class PaymentResponseDto {
    id: string;
    orderId: string;
    amount: string;
    currency: string;
    status: string;
    cardBrand?: string;
    cardLast4?: string;
    paidAt?: Date;
    createdAt: Date;
}
