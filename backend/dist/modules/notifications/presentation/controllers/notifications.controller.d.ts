import { NotificationsService } from '../../application/services/notifications.service';
import { ListNotificationsQueryDto, NotificationResponseDto } from '../dto/notifications.dto';
import { CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    listMyNotifications(user: CurrentUserPayload, query: ListNotificationsQueryDto): Promise<PaginatedResponseDto<NotificationResponseDto>>;
    markRead(user: CurrentUserPayload, id: bigint): Promise<NotificationResponseDto>;
}
