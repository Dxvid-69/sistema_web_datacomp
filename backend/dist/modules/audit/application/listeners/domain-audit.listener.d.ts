import { OnModuleInit } from '@nestjs/common';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { AuditService } from '../services/audit.service';
export declare class DomainAuditListener implements OnModuleInit {
    private readonly eventBus;
    private readonly auditService;
    private readonly logger;
    constructor(eventBus: DomainEventBus, auditService: AuditService);
    onModuleInit(): void;
    private safeAudit;
}
