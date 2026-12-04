import { Controller, MessageEvent, Sse } from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { Observable, interval, map, merge } from 'rxjs';
import { Public } from '../../presentation/decorators/public.decorator';
import { DomainEventBus, DomainEventName } from './domain-event-bus.service';

@Controller('events')
export class DomainEventsController {
  constructor(private readonly eventBus: DomainEventBus) {}

  @Public()
  @Sse('stream')
  @ApiExcludeEndpoint()
  streamEvents(): Observable<MessageEvent> {
    const domainStream$ = new Observable<MessageEvent>((subscriber) => {
      const unsubscribe = this.eventBus.subscribeAll(
        (ev: { type: DomainEventName; payload: unknown }) => {
          subscriber.next({
            type: 'domain-event',
            data: {
              event: ev.type,
              payload: ev.payload,
              timestamp: new Date().toISOString(),
            },
          });
        },
      );

      return () => {
        unsubscribe();
      };
    });

    const heartbeat$ = interval(25000).pipe(
      map(
        (): MessageEvent => ({
          type: 'heartbeat',
          data: { ok: true, timestamp: new Date().toISOString() },
        }),
      ),
    );

    return merge(domainStream$, heartbeat$);
  }
}
