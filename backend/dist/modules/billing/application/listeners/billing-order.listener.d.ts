import { OnModuleInit } from '@nestjs/common';
import { DomainEventBus } from '../../../../shared/application/events/domain-event-bus.service';
import { BillingService } from '../services/billing.service';
export declare class BillingOrderListener implements OnModuleInit {
    private readonly eventBus;
    private readonly billingService;
    private readonly logger;
    constructor(eventBus: DomainEventBus, billingService: BillingService);
    onModuleInit(): void;
}
