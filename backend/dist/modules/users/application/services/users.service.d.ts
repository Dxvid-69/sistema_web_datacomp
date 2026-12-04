import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PasswordHasherPort } from '../../../auth/application/ports/outbound/password-hasher.port';
import { AssignRoleRequestDto, CreateUserRequestDto, UpdateUserRequestDto, UserResponseDto } from '../../presentation/dto/users.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class UsersService {
    private readonly prisma;
    private readonly passwordHasher;
    constructor(prisma: PrismaService, passwordHasher: PasswordHasherPort);
    createUser(dto: CreateUserRequestDto): Promise<UserResponseDto>;
    listUsers(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<UserResponseDto>>;
    getUserById(id: bigint): Promise<UserResponseDto>;
    updateUser(id: bigint, dto: UpdateUserRequestDto): Promise<UserResponseDto>;
    listRoles(): Promise<{
        id: string;
        code: string;
        name: string;
        usersCount: number;
        createdAt: string;
    }[]>;
    assignRole(userId: bigint, dto: AssignRoleRequestDto): Promise<UserResponseDto>;
    removeRole(userId: bigint, roleCode: string): Promise<UserResponseDto>;
    private ensureNotLastActiveAdmin;
    private toResponse;
}
