import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { AdjustStockRequestDto, InventoryMovementResponseDto, InventoryResponseDto } from '../../presentation/dto/inventory.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
export declare class InventoryService {
    private readonly prisma;
    private readonly eventBus;
    constructor(prisma: PrismaService, eventBus: DomainEventBus);
    getInventory(productId: bigint): Promise<InventoryResponseDto>;
    listInventory(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<InventoryResponseDto>>;
    adjustStock(productId: bigint, dto: AdjustStockRequestDto, userId?: bigint): Promise<InventoryResponseDto>;
    listMovements(productId: bigint, pagination: PaginationQueryDto): Promise<PaginatedResponseDto<InventoryMovementResponseDto>>;
    listAllMovements(pagination: PaginationQueryDto): Promise<{
        data: {
            id: string;
            productId: string;
            productSku: string;
            productName: string;
            purchaseId: string | null;
            orderId: string | null;
            type: string;
            quantity: number;
            stockBefore: number;
            stockAfter: number;
            reservedBefore: number;
            reservedAfter: number;
            reason: string | null;
            userName: string;
            createdAt: string;
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    private toResponse;
}
