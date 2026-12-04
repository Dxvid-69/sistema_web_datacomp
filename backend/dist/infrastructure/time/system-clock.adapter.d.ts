import { ClockPort } from '../../shared/application/ports/clock.port';
export declare class SystemClockAdapter implements ClockPort {
    now(): Date;
    nowIso(): string;
    addMinutes(minutes: number): Date;
}
