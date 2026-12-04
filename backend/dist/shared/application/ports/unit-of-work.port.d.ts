export interface UnitOfWorkPort {
    execute<T>(operation: (tx: any) => Promise<T>): Promise<T>;
}
export declare const UNIT_OF_WORK: unique symbol;
