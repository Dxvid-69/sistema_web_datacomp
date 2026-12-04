import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { ReceiptIssuerFactory } from '../../domain/factories/receipt-issuer.factory';
import { AuditedCommandBus } from '../../../audit/application/commands/audited-command-bus';
import { IssueReceiptRequestDto, ReceiptResponseDto, VoidReceiptRequestDto } from '../../presentation/dto/billing.dto';
export declare class BillingService {
    private readonly prisma;
    private readonly receiptIssuerFactory;
    private readonly eventBus;
    private readonly commandBus;
    constructor(prisma: PrismaService, receiptIssuerFactory: ReceiptIssuerFactory, eventBus: DomainEventBus, commandBus: AuditedCommandBus);
    issueReceipt(dto: IssueReceiptRequestDto): Promise<ReceiptResponseDto>;
    voidReceipt(receiptId: bigint, dto: VoidReceiptRequestDto): Promise<ReceiptResponseDto>;
    listReceipts(): Promise<ReceiptResponseDto[]>;
    listSeries(): Promise<{
        id: string;
        type: string;
        series: string;
        nextNumber: string;
        active: boolean;
    }[]>;
    createSeries(dto: {
        type: string;
        series: string;
        nextNumber?: number;
    }): Promise<{
        id: string;
        type: string;
        series: string;
        nextNumber: string;
        active: boolean;
    }>;
    updateSeries(id: bigint, dto: {
        active?: boolean;
        nextNumber?: number;
    }): Promise<{
        id: string;
        type: string;
        series: string;
        nextNumber: string;
        active: boolean;
    }>;
    getReceiptById(receiptId: bigint): Promise<ReceiptResponseDto>;
    getReceiptsByOrder(orderId: bigint): Promise<ReceiptResponseDto[]>;
    private mapToResponse;
}
