import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from '../../application/services/notifications.service';
import {
  ListNotificationsQueryDto,
  NotificationResponseDto,
} from '../dto/notifications.dto';
import { CurrentUser, CurrentUserPayload } from '../../../../shared/presentation/decorators/current-user.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { PaginatedResponseDto } from '../../../../shared/presentation/dto/paginated.response.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('me')
  @ApiOperation({ summary: 'List notifications for authenticated user/customer' })
  async listMyNotifications(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: ListNotificationsQueryDto,
  ): Promise<PaginatedResponseDto<NotificationResponseDto>> {
    const customerId = user.actorType === 'CUSTOMER' ? BigInt(user.sub) : undefined;
    const userId = user.actorType === 'USER' ? BigInt(user.sub) : undefined;
    return this.notificationsService.listMyNotifications(customerId, userId, query);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markRead(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<NotificationResponseDto> {
    const customerId = user.actorType === 'CUSTOMER' ? BigInt(user.sub) : undefined;
    const userId = user.actorType === 'USER' ? BigInt(user.sub) : undefined;
    return this.notificationsService.markAsRead(id, customerId, userId);
  }
}
