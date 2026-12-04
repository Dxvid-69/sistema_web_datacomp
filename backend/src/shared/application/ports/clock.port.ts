export interface ClockPort {
  now(): Date;
  nowIso(): string;
  addMinutes(minutes: number): Date;
}

export const CLOCK_PORT = Symbol('CLOCK_PORT');
