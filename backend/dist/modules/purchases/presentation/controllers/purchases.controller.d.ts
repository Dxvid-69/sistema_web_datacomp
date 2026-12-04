import { PurchasesService } from '../../application/services/purchases.service';
import { CreatePurchaseRequestDto, PurchaseResponseDto } from '../dto/purchases.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class PurchasesController {
    private readonly purchasesService;
    constructor(purchasesService: PurchasesService);
    create(dto: CreatePurchaseRequestDto, user: CurrentUserPayload): Promise<PurchaseResponseDto>;
    list(pagination: PaginationQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<PurchaseResponseDto>>;
    getById(id: bigint): Promise<PurchaseResponseDto>;
    receive(id: bigint): Promise<PurchaseResponseDto>;
    cancel(id: bigint): Promise<PurchaseResponseDto>;
}
