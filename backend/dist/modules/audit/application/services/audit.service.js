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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const paginated_response_dto_1 = require("../../../../shared/presentation/dto/paginated.response.dto");
let AuditService = class AuditService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async log(entity, entityId, action, before, after, userId) {
        await this.prisma.audit.create({
            data: {
                entity,
                entityId,
                action,
                before: before ?? undefined,
                after: after ?? undefined,
                userId: userId ?? undefined,
            },
        });
    }
    async list(query) {
        const where = {};
        if (query.entity)
            where.entity = query.entity;
        if (query.action)
            where.action = query.action;
        const [total, items] = await Promise.all([
            this.prisma.audit.count({ where }),
            this.prisma.audit.findMany({
                where,
                skip: query.skip,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
                include: { user: true },
            }),
        ]);
        const mapped = items.map((a) => {
            const afterObj = (a.after && typeof a.after === 'object' ? a.after : null);
            const beforeObj = (a.before && typeof a.before === 'object' ? a.before : null);
            const actor = afterObj?._actor || beforeObj?._actor;
            const resolvedUserName = a.user
                ? a.user.name
                : actor?.actorType === 'CUSTOMER'
                    ? `Cliente: ${actor.name || actor.email || actor.userId}`
                    : actor?.name || 'Sistema';
            return {
                id: a.id.toString(),
                userId: a.userId ? a.userId.toString() : actor?.userId ? String(actor.userId) : undefined,
                userName: resolvedUserName,
                entity: a.entity,
                entityId: a.entityId.toString(),
                action: a.action,
                before: a.before,
                after: a.after,
                createdAt: a.createdAt,
            };
        });
        return new paginated_response_dto_1.PaginatedResponseDto(mapped, total, query.page, query.limit);
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditService);
//# sourceMappingURL=audit.service.js.map