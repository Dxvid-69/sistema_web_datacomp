export declare class CreateSupplierRequestDto {
    name: string;
    ruc?: string;
    phone?: string;
    email?: string;
    address?: string;
    contact?: string;
}
export declare class UpdateSupplierRequestDto {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    contact?: string;
    active?: boolean;
}
export declare class SupplierResponseDto {
    id: string;
    name: string;
    ruc: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    contact: string | null;
    active: boolean;
    createdAt: string;
}
