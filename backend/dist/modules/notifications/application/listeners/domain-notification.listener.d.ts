import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { NotificationsService } from '../services/notifications.service';
import { EmailService } from '../services/email.service';
export declare class DomainNotificationListener implements OnModuleInit {
    private readonly eventBus;
    private readonly notificationsService;
    private readonly emailService;
    private readonly prisma;
    private readonly logger;
    constructor(eventBus: DomainEventBus, notificationsService: NotificationsService, emailService: EmailService, prisma: PrismaService);
    onModuleInit(): void;
    private safeNotify;
}
