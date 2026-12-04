import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { AuditableCommand } from '../../../audit/application/commands/audited-command-bus';
import { ReceiptResponseDto, VoidReceiptRequestDto } from '../../presentation/dto/billing.dto';
export declare class VoidReceiptCommand implements AuditableCommand<ReceiptResponseDto> {
    private readonly prisma;
    private readonly receiptId;
    private readonly dto;
    private readonly mapper;
    readonly userId?: bigint | undefined;
    readonly entity = "comprobantes";
    readonly action = "ANULAR";
    constructor(prisma: PrismaService, receiptId: bigint, dto: VoidReceiptRequestDto, mapper: (receipt: any) => ReceiptResponseDto, userId?: bigint | undefined);
    captureBefore(): Promise<unknown>;
    execute(): Promise<ReceiptResponseDto>;
    extractEntityId(result: ReceiptResponseDto): bigint;
    extractAfter(result: ReceiptResponseDto): unknown;
}
