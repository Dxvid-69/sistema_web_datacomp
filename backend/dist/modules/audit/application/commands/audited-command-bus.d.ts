import { AuditService } from '../services/audit.service';
export interface AuditableCommand<TResult> {
    readonly entity: string;
    readonly action: string;
    readonly userId?: bigint;
    captureBefore?(): Promise<unknown>;
    execute(): Promise<TResult>;
    extractEntityId(result: TResult): bigint;
    extractAfter?(result: TResult): unknown;
}
export declare class AuditedCommandBus {
    private readonly auditService;
    constructor(auditService: AuditService);
    execute<TResult>(command: AuditableCommand<TResult>): Promise<TResult>;
}
