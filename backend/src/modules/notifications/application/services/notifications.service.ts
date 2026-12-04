import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import {
  EntityNotFoundException,
  ForbiddenException,
} from '../../../../shared/domain/exceptions/domain.exception';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import {
  ListNotificationsQueryDto,
  NotificationResponseDto,
} from '../../presentation/dto/notifications.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async sendNotification(
    channel: 'INTERNA' | 'EMAIL',
    title: string,
    message: string,
    customerId?: bigint,
    userId?: bigint,
  ): Promise<NotificationResponseDto> {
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

  async markAsRead(
    id: bigint,
    customerId?: bigint,
    userId?: bigint,
  ): Promise<NotificationResponseDto> {
    const notif = await this.prisma.notification.findUnique({ where: { id } });
    if (!notif) throw new EntityNotFoundException('Notification', id.toString());

    if (customerId && notif.customerId !== customerId) {
      throw new ForbiddenException('Cannot modify this notification');
    }
    if (userId && notif.userId !== userId) {
      throw new ForbiddenException('Cannot modify this notification');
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

  async listMyNotifications(
    customerId?: bigint,
    userId?: bigint,
    query: ListNotificationsQueryDto = new ListNotificationsQueryDto(),
  ): Promise<PaginatedResponseDto<NotificationResponseDto>> {
    const where: any = {};
    if (customerId) where.customerId = customerId;
    if (userId) where.userId = userId;
    if (query.unreadOnly) where.readAt = null;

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

    return new PaginatedResponseDto(mapped, total, query.page, query.limit);
  }
}
