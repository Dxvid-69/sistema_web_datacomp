import { CustomersService } from '../../application/services/customers.service';
import { CustomerProfileResponseDto, FavoriteProductDto, UpdateCustomerProfileRequestDto } from '../dto/customers.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    getMyProfile(user: CurrentUserPayload): Promise<CustomerProfileResponseDto>;
    updateMyProfile(user: CurrentUserPayload, dto: UpdateCustomerProfileRequestDto): Promise<CustomerProfileResponseDto>;
    listFavorites(user: CurrentUserPayload): Promise<FavoriteProductDto[]>;
    addFavorite(user: CurrentUserPayload, productId: bigint): Promise<{
        message: string;
    }>;
    removeFavorite(user: CurrentUserPayload, productId: bigint): Promise<{
        message: string;
    }>;
    listAllForAdmin(pagination: PaginationQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<CustomerProfileResponseDto>>;
}
