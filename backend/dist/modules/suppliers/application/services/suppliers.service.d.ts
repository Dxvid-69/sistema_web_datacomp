import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CreateSupplierRequestDto, SupplierResponseDto, UpdateSupplierRequestDto } from '../../presentation/dto/suppliers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class SuppliersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createSupplier(dto: CreateSupplierRequestDto): Promise<SupplierResponseDto>;
    listSuppliers(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<SupplierResponseDto>>;
    getSupplierById(id: bigint): Promise<SupplierResponseDto>;
    updateSupplier(id: bigint, dto: UpdateSupplierRequestDto): Promise<SupplierResponseDto>;
    private toResponse;
}
