import { BillingDocumentType, ConsigneeDocumentType, DeliveryMethod, ReceiptType } from '../../domain/enums/order-status.enum';
export declare class BillingRequestDto {
    receiptType: ReceiptType;
    documentType: BillingDocumentType;
    documentNumber: string;
    legalName: string;
    phone: string;
    email: string;
    taxAddress?: string;
}
export declare class ConsigneeRequestDto {
    fullName: string;
    documentType: ConsigneeDocumentType;
    documentNumber: string;
    phone: string;
}
export declare class CreateCheckoutRequestDto {
    cartId: string;
    deliveryMethod: DeliveryMethod;
    pickupLocationId?: string;
    shalomAgencyId?: string;
    couponCode?: string;
    customerNotes?: string;
    billing: BillingRequestDto;
    consignee?: ConsigneeRequestDto;
    successUrl?: string;
    cancelUrl?: string;
}
export declare class CheckoutResponseDto {
    orderId: string;
    orderNumber: string;
    status: string;
    currency: string;
    subtotal: string;
    discount: string;
    shippingCost: string;
    tax: string;
    total: string;
    reservationExpiresAt: string;
    clientSecret?: string;
    checkoutUrl?: string;
    stripeSessionId?: string;
}
