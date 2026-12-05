import { AsyncLocalStorage } from 'async_hooks';

export interface AuditActorContext {
  actorType: 'USER' | 'CUSTOMER' | 'PUBLIC' | 'SYSTEM';
  userId?: string;
  email?: string;
  name?: string;
  ip?: string;
  method?: string;
  path?: string;
}

const auditStorage = new AsyncLocalStorage<AuditActorContext>();

export function runWithAuditContext<T>(
  context: AuditActorContext,
  fn: () => T,
): T {
  return auditStorage.run(context, fn);
}

export function getAuditContext(): AuditActorContext | undefined {
  return auditStorage.getStore();
}
