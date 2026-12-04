import { InventoryService } from '../../application/services/inventory.service';
import { AdjustStockRequestDto, InventoryResponseDto } from '../dto/inventory.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
    list(pagination: PaginationQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<InventoryResponseDto>>;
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
    getById(id: bigint): Promise<InventoryResponseDto>;
    adjust(id: bigint, dto: AdjustStockRequestDto, user: CurrentUserPayload): Promise<InventoryResponseDto>;
    listMovements(id: bigint, pagination: PaginationQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<import("../dto/inventory.dto").InventoryMovementResponseDto>>;
}
