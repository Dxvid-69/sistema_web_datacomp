import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
export declare class NotificationResponseDto {
    id: string;
    channel: string;
    title: string;
    message: string;
    readAt?: Date;
    createdAt: Date;
}
export declare class ListNotificationsQueryDto extends PaginationQueryDto {
    unreadOnly?: boolean;
}
