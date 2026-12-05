export interface AuditActorContext {
    actorType: 'USER' | 'CUSTOMER' | 'PUBLIC' | 'SYSTEM';
    userId?: string;
    email?: string;
    name?: string;
    ip?: string;
    method?: string;
    path?: string;
}
export declare function runWithAuditContext<T>(context: AuditActorContext, fn: () => T): T;
export declare function getAuditContext(): AuditActorContext | undefined;
