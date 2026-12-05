import { Response } from 'express';
import { OperationsService } from '../application/services/operations.service';
declare class CreateClaimDto {
    type: 'RECLAMO' | 'QUEJA';
    customerName: string;
    documentType: string;
    documentNumber: string;
    email: string;
    phone: string;
    orderNumber?: string;
    detail: string;
    consumerRequest: string;
}
declare class RespondClaimDto {
    status: string;
    providerResponse?: string;
}
declare class CreateRmaDto {
    orderNumber: string;
    productSku: string;
    productName: string;
    serialNumber: string;
    reason: string;
    customerEmail?: string;
}
declare class UpdateRmaDto {
    status: string;
    diagnosis?: string;
    resolution?: string;
}
declare class SubscribeStockAlertDto {
    productId: string;
    email: string;
}
declare class GenerateQuotePdfDto {
    customerName?: string;
    documentNumber?: string;
    items: Array<{
        sku?: string;
        name: string;
        quantity: number;
        unitPrice: number;
    }>;
}
declare class UploadImageDto {
    filename: string;
    base64Data: string;
}
export declare class OperationsController {
    private readonly operationsService;
    constructor(operationsService: OperationsService);
    createClaim(dto: CreateClaimDto): Promise<{
        id: any;
        code: any;
        type: any;
        customerName: any;
        documentType: any;
        documentNumber: any;
        email: any;
        phone: any;
        orderNumber: any;
        detail: any;
        consumerRequest: any;
        status: any;
        providerResponse: any;
        respondedAt: any;
        createdAt: any;
    }>;
    listClaims(): Promise<{
        id: any;
        code: any;
        type: any;
        customerName: any;
        documentType: any;
        documentNumber: any;
        email: any;
        phone: any;
        orderNumber: any;
        detail: any;
        consumerRequest: any;
        status: any;
        providerResponse: any;
        respondedAt: any;
        createdAt: any;
    }[]>;
    respondClaim(id: bigint, dto: RespondClaimDto): Promise<{
        id: any;
        code: any;
        type: any;
        customerName: any;
        documentType: any;
        documentNumber: any;
        email: any;
        phone: any;
        orderNumber: any;
        detail: any;
        consumerRequest: any;
        status: any;
        providerResponse: any;
        respondedAt: any;
        createdAt: any;
    }>;
    createRma(dto: CreateRmaDto, user: any): Promise<{
        id: any;
        code: any;
        orderNumber: any;
        customerEmail: any;
        productSku: any;
        productName: any;
        serialNumber: any;
        reason: any;
        status: any;
        diagnosis: any;
        resolution: any;
        createdAt: any;
    }>;
    listMyRma(user: any): Promise<{
        id: any;
        code: any;
        orderNumber: any;
        customerEmail: any;
        productSku: any;
        productName: any;
        serialNumber: any;
        reason: any;
        status: any;
        diagnosis: any;
        resolution: any;
        createdAt: any;
    }[]>;
    listAllRma(): Promise<{
        id: any;
        code: any;
        orderNumber: any;
        customerEmail: any;
        productSku: any;
        productName: any;
        serialNumber: any;
        reason: any;
        status: any;
        diagnosis: any;
        resolution: any;
        createdAt: any;
    }[]>;
    updateRma(id: bigint, dto: UpdateRmaDto): Promise<{
        id: any;
        code: any;
        orderNumber: any;
        customerEmail: any;
        productSku: any;
        productName: any;
        serialNumber: any;
        reason: any;
        status: any;
        diagnosis: any;
        resolution: any;
        createdAt: any;
    }>;
    subscribeStockAlert(dto: SubscribeStockAlertDto): Promise<{
        ok: boolean;
        message: string;
    }>;
    lookupDocument(type: string, number: string): Promise<{
        valid: boolean;
        documentType: string;
        documentNumber: string;
        fullName: any;
        address: any;
        source: string;
    } | {
        valid: boolean;
        documentType: string;
        documentNumber: string;
        fullName: string;
        source: string;
        address?: undefined;
    }>;
    downloadQuotePdf(dto: GenerateQuotePdfDto, res: Response): Promise<void>;
    exportSalesCsv(): Promise<string>;
    exportKardexCsv(): Promise<string>;
    uploadProductImage(dto: UploadImageDto): Promise<{
        url: string;
        filename: string;
        sizeBytes: number;
    }>;
}
export {};
