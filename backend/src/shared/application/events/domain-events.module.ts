import { Global, Module } from '@nestjs/common';
import { DomainEventBus } from './domain-event-bus.service';
import { DomainEventsController } from './domain-events.controller';

@Global()
@Module({
  controllers: [DomainEventsController],
  providers: [DomainEventBus],
  exports: [DomainEventBus],
})
export class DomainEventsModule {}
