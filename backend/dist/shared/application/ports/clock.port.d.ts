export interface ClockPort {
    now(): Date;
    nowIso(): string;
    addMinutes(minutes: number): Date;
}
export declare const CLOCK_PORT: unique symbol;
