import { UsersService } from '../../application/services/users.service';
import { AssignRoleRequestDto, CreateUserRequestDto, UpdateUserRequestDto, UserResponseDto } from '../dto/users.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(dto: CreateUserRequestDto): Promise<UserResponseDto>;
    list(pagination: PaginationQueryDto): Promise<import("../../../../shared/presentation/dto/paginated.response.dto").PaginatedResponseDto<UserResponseDto>>;
    listRoles(): Promise<{
        id: string;
        code: string;
        name: string;
        usersCount: number;
        createdAt: string;
    }[]>;
    getById(id: bigint): Promise<UserResponseDto>;
    update(id: bigint, dto: UpdateUserRequestDto): Promise<UserResponseDto>;
    assignRole(id: bigint, dto: AssignRoleRequestDto): Promise<UserResponseDto>;
    removeRole(id: bigint, roleCode: string): Promise<UserResponseDto>;
}
