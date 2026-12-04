"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const password_hasher_port_1 = require("../../../auth/application/ports/outbound/password-hasher.port");
let UsersService = class UsersService {
    prisma;
    passwordHasher;
    constructor(prisma, passwordHasher) {
        this.prisma = prisma;
        this.passwordHasher = passwordHasher;
    }
    async createUser(dto) {
        const email = dto.email.trim().toLowerCase();
        const existing = await this.prisma.user.findFirst({
            where: { email: { equals: email, mode: 'insensitive' } },
        });
        if (existing) {
            throw new common_1.ConflictException('Ya existe un usuario con este correo electrónico.');
        }
        const roles = await this.prisma.role.findMany({
            where: { code: { in: dto.roleCodes } },
        });
        if (roles.length !== dto.roleCodes.length) {
            throw new common_1.BadRequestException('Uno o más roles proporcionados no existen.');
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
                    create: roles.map((r) => ({ roleId: r.id })),
                },
            },
            include: { userRoles: { include: { role: true } } },
        });
        return this.toResponse(user);
    }
    async listUsers(pagination) {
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
            data: users.map((u) => this.toResponse(u)),
            meta: {
                page: pagination.page,
                limit: pagination.limit,
                total,
                totalPages: Math.ceil(total / pagination.limit),
            },
        };
    }
    async getUserById(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            include: { userRoles: { include: { role: true } } },
        });
        if (!user) {
            throw new common_1.NotFoundException(`Usuario con ID ${id.toString()} no encontrado.`);
        }
        return this.toResponse(user);
    }
    async updateUser(id, dto) {
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException(`Usuario con ID ${id.toString()} no encontrado.`);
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
    async assignRole(userId, dto) {
        const role = await this.prisma.role.findUnique({ where: { code: dto.roleCode } });
        if (!role) {
            throw new common_1.NotFoundException(`Rol '${dto.roleCode}' no existe.`);
        }
        await this.prisma.userRole.upsert({
            where: { userId_roleId: { userId, roleId: role.id } },
            update: {},
            create: { userId, roleId: role.id },
        });
        return this.getUserById(userId);
    }
    async removeRole(userId, roleCode) {
        const role = await this.prisma.role.findUnique({ where: { code: roleCode } });
        if (!role) {
            throw new common_1.NotFoundException(`Rol '${roleCode}' no existe.`);
        }
        if (roleCode === 'ADMIN') {
            await this.ensureNotLastActiveAdmin(userId);
        }
        await this.prisma.userRole.deleteMany({
            where: { userId, roleId: role.id },
        });
        return this.getUserById(userId);
    }
    async ensureNotLastActiveAdmin(userId) {
        const activeAdminsCount = await this.prisma.userRole.count({
            where: {
                role: { code: 'ADMIN' },
                user: { active: true, id: { not: userId } },
            },
        });
        if (activeAdminsCount === 0) {
            throw new common_1.BadRequestException('Operación denegada: no se puede suspender ni revocar al último Administrador activo del sistema.');
        }
    }
    toResponse(user) {
        return {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            phone: user.phone,
            active: user.active,
            roles: (user.userRoles || []).map((ur) => ({
                id: ur.role.id.toString(),
                code: ur.role.code,
                name: ur.role.name,
            })),
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(password_hasher_port_1.PASSWORD_HASHER)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object])
], UsersService);
//# sourceMappingURL=users.service.js.map