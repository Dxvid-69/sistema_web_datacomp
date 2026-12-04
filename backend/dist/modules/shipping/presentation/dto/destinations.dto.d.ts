export declare class PickupLocationDto {
    id: string;
    name: string;
    department: string;
    province: string;
    district: string;
    address: string;
    reference?: string;
    phone?: string;
    schedule?: string;
    active: boolean;
}
export declare class CreatePickupLocationDto {
    name: string;
    department: string;
    province: string;
    district: string;
    address: string;
    reference?: string;
    phone?: string;
    schedule?: string;
}
export declare class UpdatePickupLocationDto extends CreatePickupLocationDto {
    active?: boolean;
}
export declare class ShalomAgencyDto {
    id: string;
    externalCode?: string;
    name: string;
    department: string;
    province?: string;
    district?: string;
    address: string;
    phone?: string;
    schedule?: string;
    active: boolean;
}
export declare class CreateShalomAgencyDto {
    externalCode?: string;
    name: string;
    department: string;
    province?: string;
    district?: string;
    address: string;
    phone?: string;
    schedule?: string;
}
export declare class UpdateShalomAgencyDto extends CreateShalomAgencyDto {
    active?: boolean;
}
