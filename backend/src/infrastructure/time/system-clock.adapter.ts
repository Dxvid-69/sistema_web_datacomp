import { Injectable } from '@nestjs/common';
import { ClockPort } from '../../shared/application/ports/clock.port';

@Injectable()
export class SystemClockAdapter implements ClockPort {
  now(): Date {
    return new Date();
  }

  nowIso(): string {
    return new Date().toISOString();
  }

  addMinutes(minutes: number): Date {
    const d = new Date();
    d.setMinutes(d.getMinutes() + minutes);
    return d;
  }
}
