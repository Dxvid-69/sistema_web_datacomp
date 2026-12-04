import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PASSWORD_HASHER, PasswordHasherPort } from '../../../auth/application/ports/outbound/password-hasher.port';
import { AssignRoleRequestDto, CreateUserRequestDto, UpdateUserRequestDto, UserResponseDto } from '../../presentation/dto/users.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async createUser(dto: CreateUserRequestDto): Promise<UserResponseDto> {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });
    if (existing) {
      throw new ConflictException('Ya existe un usuario con este correo electrónico.');
    }

    const roles = await this.prisma.role.findMany({
      where: { code: { in: dto.roleCodes } },
    });
    if (roles.length !== dto.roleCodes.length) {
      throw new BadRequestException('Uno o más roles proporcionados no existen.');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
        phone: dto.phone?.trim(),
        active: true,
        userRoles: {
          create: roles.map((r: any) => ({ roleId: r.id })),
        },
      },
      include: { userRoles: { include: { role: true } } },
    });

    return this.toResponse(user);
  }

  async listUsers(pagination: PaginationQueryDto): Promise<PaginatedResponseDto<UserResponseDto>> {
    const [total, users] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.findMany({
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        include: { userRoles: { include: { role: true } } },
      }),
    ]);

    return {
      data: users.map((u: any) => this.toResponse(u)),
      meta: {
        page: pagination.page,
        limit: pagination.limit,
        total,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async getUserById(id: bigint): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { userRoles: { include: { role: true } } },
    });
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id.toString()} no encontrado.`);
    }
    return this.toResponse(user);
  }

  async updateUser(id: bigint, dto: UpdateUserRequestDto): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id.toString()} no encontrado.`);
    }

    if (dto.active === false && user.active) {
      await this.ensureNotLastActiveAdmin(id);
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        name: dto.name?.trim(),
        phone: dto.phone?.trim(),
        active: dto.active,
      },
      include: { userRoles: { include: { role: true } } },
    });

    return this.toResponse(updated);
  }

  async listRoles() {
    const roles = await this.prisma.role.findMany({
      include: { _count: { select: { userRoles: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
    return roles.map((r) => ({
      id: r.id.toString(),
      code: r.code,
      name: r.name,
      usersCount: r._count.userRoles,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async assignRole(userId: bigint, dto: AssignRoleRequestDto): Promise<UserResponseDto> {
    const role = await this.prisma.role.findUnique({ where: { code: dto.roleCode } });
    if (!role) {
      throw new NotFoundException(`Rol '${dto.roleCode}' no existe.`);
    }

    await this.prisma.userRole.upsert({
      where: { userId_roleId: { userId, roleId: role.id } },
      update: {},
      create: { userId, roleId: role.id },
    });

    return this.getUserById(userId);
  }

  async removeRole(userId: bigint, roleCode: string): Promise<UserResponseDto> {
    const role = await this.prisma.role.findUnique({ where: { code: roleCode } });
    if (!role) {
      throw new NotFoundException(`Rol '${roleCode}' no existe.`);
    }

    if (roleCode === 'ADMIN') {
      await this.ensureNotLastActiveAdmin(userId);
    }

    await this.prisma.userRole.deleteMany({
      where: { userId, roleId: role.id },
    });

    return this.getUserById(userId);
  }

  private async ensureNotLastActiveAdmin(userId: bigint) {
    const activeAdminsCount = await this.prisma.userRole.count({
      where: {
        role: { code: 'ADMIN' },
        user: { active: true, id: { not: userId } },
      },
    });

    if (activeAdminsCount === 0) {
      throw new BadRequestException('Operación denegada: no se puede suspender ni revocar al último Administrador activo del sistema.');
    }
  }

  private toResponse(user: any): UserResponseDto {
    return {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      active: user.active,
      roles: (user.userRoles || []).map((ur: any) => ({
        id: ur.role.id.toString(),
        code: ur.role.code,
        name: ur.role.name,
      })),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
