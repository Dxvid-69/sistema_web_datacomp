import { Module } from '@nestjs/common';
import { NotificationsService } from './application/services/notifications.service';
import { EmailService } from './application/services/email.service';
import { NotificationsController } from './presentation/controllers/notifications.controller';
import { DomainNotificationListener } from './application/listeners/domain-notification.listener';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, EmailService, DomainNotificationListener],
  exports: [NotificationsService, EmailService],
})
export class NotificationsModule {}
