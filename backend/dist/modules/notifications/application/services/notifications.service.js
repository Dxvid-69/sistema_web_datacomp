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
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const domain_exception_1 = require("../../../../shared/domain/exceptions/domain.exception");
const paginated_response_dto_1 = require("../../../../shared/presentation/dto/paginated.response.dto");
const notifications_dto_1 = require("../../presentation/dto/notifications.dto");
let NotificationsService = class NotificationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async sendNotification(channel, title, message, customerId, userId) {
        const created = await this.prisma.notification.create({
            data: {
                channel,
                title,
                message,
                customerId,
                userId,
            },
        });
        return {
            id: created.id.toString(),
            channel: created.channel,
            title: created.title,
            message: created.message,
            readAt: created.readAt ?? undefined,
            createdAt: created.createdAt,
        };
    }
    async markAsRead(id, customerId, userId) {
        const notif = await this.prisma.notification.findUnique({ where: { id } });
        if (!notif)
            throw new domain_exception_1.EntityNotFoundException('Notification', id.toString());
        if (customerId && notif.customerId !== customerId) {
            throw new domain_exception_1.ForbiddenException('Cannot modify this notification');
        }
        if (userId && notif.userId !== userId) {
            throw new domain_exception_1.ForbiddenException('Cannot modify this notification');
        }
        const updated = await this.prisma.notification.update({
            where: { id },
            data: { readAt: new Date() },
        });
        return {
            id: updated.id.toString(),
            channel: updated.channel,
            title: updated.title,
            message: updated.message,
            readAt: updated.readAt ?? undefined,
            createdAt: updated.createdAt,
        };
    }
    async listMyNotifications(customerId, userId, query = new notifications_dto_1.ListNotificationsQueryDto()) {
        const where = {};
        if (customerId)
            where.customerId = customerId;
        if (userId)
            where.userId = userId;
        if (query.unreadOnly)
            where.readAt = null;
        const [total, items] = await Promise.all([
            this.prisma.notification.count({ where }),
            this.prisma.notification.findMany({
                where,
                skip: query.skip,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
            }),
        ]);
        const mapped = items.map((n) => ({
            id: n.id.toString(),
            channel: n.channel,
            title: n.title,
            message: n.message,
            readAt: n.readAt ?? undefined,
            createdAt: n.createdAt,
        }));
        return new paginated_response_dto_1.PaginatedResponseDto(mapped, total, query.page, query.limit);
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map