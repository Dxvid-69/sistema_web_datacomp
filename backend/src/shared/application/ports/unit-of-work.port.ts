export interface UnitOfWorkPort {
  execute<T>(operation: (tx: any) => Promise<T>): Promise<T>;
}

export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');
