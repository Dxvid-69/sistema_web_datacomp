import { MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';
import { DomainEventBus } from './domain-event-bus.service';
export declare class DomainEventsController {
    private readonly eventBus;
    constructor(eventBus: DomainEventBus);
    streamEvents(): Observable<MessageEvent>;
}
