import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CreatePurchaseRequestDto, PurchaseResponseDto } from '../../presentation/dto/purchases.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class PurchasesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createPurchase(dto: CreatePurchaseRequestDto, userId: bigint): Promise<PurchaseResponseDto>;
    receivePurchase(purchaseId: bigint): Promise<PurchaseResponseDto>;
    cancelPurchase(purchaseId: bigint): Promise<PurchaseResponseDto>;
    listPurchases(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<PurchaseResponseDto>>;
    getPurchaseById(id: bigint): Promise<PurchaseResponseDto>;
    private toResponse;
}
