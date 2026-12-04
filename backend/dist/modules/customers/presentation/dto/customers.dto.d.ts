export declare class UpdateCustomerProfileRequestDto {
    name?: string;
    phone?: string;
    documentType?: string;
    documentNumber?: string;
}
export declare class CustomerProfileResponseDto {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    documentType: string | null;
    documentNumber: string | null;
    registered: boolean;
    active: boolean;
    createdAt: string;
}
export declare class FavoriteProductDto {
    id: string;
    sku: string;
    name: string;
    imagen_url: string | null;
    price: string;
    discount: string;
    addedAt: string;
}
