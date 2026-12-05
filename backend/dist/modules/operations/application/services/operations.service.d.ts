import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { EmailService } from '../../../notifications/application/services/email.service';
import { InventoryMovementIterator } from '../../../inventory/domain/iterators/inventory-movement.iterator';
export declare class OperationsService implements OnModuleInit {
    private readonly prisma;
    private readonly eventBus;
    private readonly emailService;
    private readonly movementIterator;
    private readonly logger;
    constructor(prisma: PrismaService, eventBus: DomainEventBus, emailService: EmailService, movementIterator: InventoryMovementIterator);
    onModuleInit(): void;
    createClaim(dto: {
        type: 'RECLAMO' | 'QUEJA';
        customerName: string;
        documentType: string;
        documentNumber: string;
        email: string;
        phone: string;
        orderNumber?: string;
        detail: string;
        consumerRequest: string;
    }): Promise<{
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
    respondClaim(id: bigint, dto: {
        status: string;
        providerResponse?: string;
    }): Promise<{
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
    private mapClaim;
    createRma(dto: {
        orderNumber: string;
        productSku: string;
        productName: string;
        serialNumber: string;
        reason: string;
        customerEmail?: string;
    }, customerId?: bigint, actorEmail?: string): Promise<{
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
    listMyRma(customerId?: bigint, email?: string): Promise<{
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
    updateRma(id: bigint, dto: {
        status: string;
        diagnosis?: string;
        resolution?: string;
    }): Promise<{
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
    private mapRma;
    subscribeStockAlert(productId: bigint, email: string): Promise<{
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
    generateQuotePdf(dto: {
        customerName?: string;
        documentNumber?: string;
        items: Array<{
            sku?: string;
            name: string;
            quantity: number;
            unitPrice: number;
        }>;
    }): Promise<Buffer>;
    exportSalesCsv(): Promise<string>;
    exportKardexCsv(): Promise<string>;
    saveUploadedImage(dto: {
        filename: string;
        base64Data: string;
    }): Promise<{
        url: string;
        filename: string;
        sizeBytes: number;
    }>;
    private escape;
}
