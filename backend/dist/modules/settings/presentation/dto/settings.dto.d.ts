export declare class UpdateStoreSettingRequestDto {
    name?: string;
    businessName?: string;
    ruc?: string;
    contactEmail?: string;
    phone?: string;
    address?: string;
    taxPercentage?: number;
    logoUrl?: string;
    status?: string;
}
export declare class StoreSettingResponseDto {
    id: number;
    name: string;
    slug: string;
    businessName: string | null;
    ruc: string | null;
    contactEmail: string | null;
    phone: string | null;
    address: string | null;
    currency: string;
    timezone: string;
    taxPercentage: string;
    logoUrl: string | null;
    status: string;
}
