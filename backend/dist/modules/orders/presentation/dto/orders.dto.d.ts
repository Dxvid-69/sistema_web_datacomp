import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class OrderDetailResponseDto {
    id: string;
    productId: string;
    productSku: string;
    productName: string;
    imageUrl?: string | null;
    brand?: string;
    quantity: number;
    unitPrice: string;
    discountPercentage: string;
    discount: string;
    tax: string;
    total: string;
}
export declare class OrderBillingResponseDto {
    receiptType: string;
    documentType: string;
    documentNumber: string;
    legalName: string;
    phone: string;
    email: string;
    taxAddress?: string;
}
export declare class OrderConsigneeResponseDto {
    fullName: string;
    documentType: string;
    documentNumber: string;
    phone: string;
}
export declare class OrderShippingResponseDto {
    deliveryMethod: string;
    status: string;
    destinationName: string;
    destinationDepartment: string;
    destinationProvince?: string;
    destinationDistrict?: string;
    destinationAddress: string;
    destinationPhone?: string;
    shalomOrderNumber?: string;
    shalomCode?: string;
}
export declare class OrderEventResponseDto {
    id: string;
    origin: string;
    eventType: string;
    stateBefore?: string;
    stateNew: string;
    description?: string;
    occurredAt: Date;
}
export declare class OrderResponseDto {
    id: string;
    number: string;
    status: string;
    currency: string;
    subtotal: string;
    discount: string;
    shippingCost: string;
    tax: string;
    total: string;
    reservationExpiresAt?: Date;
    customerNotes?: string;
    createdAt: Date;
    invoiceNumber?: string;
    details: OrderDetailResponseDto[];
    billing?: OrderBillingResponseDto;
    consignee?: OrderConsigneeResponseDto;
    shipping?: OrderShippingResponseDto;
    events: OrderEventResponseDto[];
}
export declare class OrderSummaryResponseDto {
    id: string;
    number: string;
    status: string;
    currency: string;
    total: string;
    totalItems: number;
    createdAt: Date;
    subtotal?: string;
    discount?: string;
    shippingCost?: string;
    invoiceNumber?: string;
    shipping?: OrderShippingResponseDto;
    consignee?: OrderConsigneeResponseDto;
    details?: Partial<OrderDetailResponseDto>[];
}
export declare class ListOrdersQueryDto extends PaginationQueryDto {
    status?: string;
}
export declare class CancelOrderRequestDto {
    reason: string;
}
