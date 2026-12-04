import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { CustomerProfileResponseDto, FavoriteProductDto, UpdateCustomerProfileRequestDto } from '../../presentation/dto/customers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class CustomersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getProfile(customerId: bigint): Promise<CustomerProfileResponseDto>;
    updateProfile(customerId: bigint, dto: UpdateCustomerProfileRequestDto): Promise<CustomerProfileResponseDto>;
    listFavorites(customerId: bigint): Promise<FavoriteProductDto[]>;
    addFavorite(customerId: bigint, productId: bigint): Promise<{
        message: string;
    }>;
    removeFavorite(customerId: bigint, productId: bigint): Promise<{
        message: string;
    }>;
    listCustomersAdmin(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<CustomerProfileResponseDto>>;
    private toResponse;
}
