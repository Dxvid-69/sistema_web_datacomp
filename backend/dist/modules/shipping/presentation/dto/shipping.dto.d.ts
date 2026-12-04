export declare class AdvanceShippingStatusDto {
    note?: string;
}
export declare class HandoverShalomRequestDto {
    shalomOrderNumber: string;
    shalomCode: string;
    shalomKey?: string;
    agencyOriginName?: string;
}
export declare class ConfirmDeliveryRequestDto {
    deliveryNote?: string;
    deliveryProofUrl?: string;
}
export declare class ShippingDetailResponseDto {
    orderId: string;
    deliveryMethod: string;
    status: string;
    destinationName: string;
    destinationDepartment: string;
    destinationProvince?: string;
    destinationDistrict?: string;
    destinationAddress: string;
    destinationPhone?: string;
    destinationSchedule?: string;
    shalomOrderNumber?: string;
    shalomCode?: string;
    agencyOriginName?: string;
    agencyHandoverAt?: Date;
    customerDeliveredAt?: Date;
    deliveryNote?: string;
    deliveryProofUrl?: string;
}
