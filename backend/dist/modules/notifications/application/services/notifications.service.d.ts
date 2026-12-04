import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
import { ListNotificationsQueryDto, NotificationResponseDto } from '../../presentation/dto/notifications.dto';
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    sendNotification(channel: 'INTERNA' | 'EMAIL', title: string, message: string, customerId?: bigint, userId?: bigint): Promise<NotificationResponseDto>;
    markAsRead(id: bigint, customerId?: bigint, userId?: bigint): Promise<NotificationResponseDto>;
    listMyNotifications(customerId?: bigint, userId?: bigint, query?: ListNotificationsQueryDto): Promise<PaginatedResponseDto<NotificationResponseDto>>;
}
