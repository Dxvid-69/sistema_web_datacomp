import { BillingService } from '../../application/services/billing.service';
import { IssueReceiptRequestDto, ReceiptResponseDto, VoidReceiptRequestDto } from '../dto/billing.dto';
export declare class BillingController {
    private readonly billingService;
    constructor(billingService: BillingService);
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
    issueReceipt(dto: IssueReceiptRequestDto): Promise<ReceiptResponseDto>;
    voidReceipt(id: bigint, dto: VoidReceiptRequestDto): Promise<ReceiptResponseDto>;
    getReceipt(id: bigint): Promise<ReceiptResponseDto>;
    getReceiptsByOrder(orderId: bigint): Promise<ReceiptResponseDto[]>;
}
