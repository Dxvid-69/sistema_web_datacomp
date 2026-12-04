import { SuppliersService } from '../../application/services/suppliers.service';
import { CreateSupplierRequestDto, SupplierResponseDto, UpdateSupplierRequestDto } from '../dto/suppliers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class SuppliersController {
    private readonly suppliersService;
    constructor(suppliersService: SuppliersService);
    create(dto: CreateSupplierRequestDto): Promise<SupplierResponseDto>;
    list(pagination: PaginationQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<SupplierResponseDto>>;
    getById(id: bigint): Promise<SupplierResponseDto>;
    update(id: bigint, dto: UpdateSupplierRequestDto): Promise<SupplierResponseDto>;
}
