import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { getAuditContext } from '../../shared/application/context/audit-context';

const MODEL_TO_TABLE: Record<string, string> = Object.fromEntries(
  Prisma.dmmf.datamodel.models.map((m) => [m.name, m.dbName || m.name]),
);

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'password_hash',
  'token',
  'refreshToken',
  'secret',
  'resetCode',
  'codigo_recuperacion',
]);

function sanitizeForAudit(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined) return undefined;
  if (depth > 6) return '[MaxDepth]';
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') {
    if (typeof (value as any).toNumber === 'function' && (value as any).constructor?.name === 'Decimal') {
      return Number((value as any).toString());
    }
    if (Array.isArray(value)) {
      return value.slice(0, 50).map((item) => sanitizeForAudit(item, depth + 1));
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k)) {
        out[k] = '[REDACTED]';
      } else {
        const sanitized = sanitizeForAudit(v, depth + 1);
        if (sanitized !== undefined) {
          out[k] = sanitized;
        }
      }
    }
    return out;
  }
  return value;
}

function extractEntityId(record: any, fallbackWhere?: any): bigint {
  const raw = record?.id ?? fallbackWhere?.id;
  if (typeof raw === 'bigint') return raw;
  if (typeof raw === 'number' && Number.isFinite(raw)) return BigInt(Math.trunc(raw));
  if (typeof raw === 'string' && /^\d+$/.test(raw)) return BigInt(raw);
  return 0n;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });

    const baseClient = this;
    const extended = this.$extends({
      query: {
        $allModels: {
          async $allOperations({ model, operation, args, query }) {
            const mutatingOps = new Set([
              'create',
              'createMany',
              'createManyAndReturn',
              'update',
              'updateMany',
              'upsert',
              'delete',
              'deleteMany',
            ]);

            if (!model || model === 'Audit' || !mutatingOps.has(operation)) {
              return query(args);
            }

            const modelDelegateKey = model.charAt(0).toLowerCase() + model.slice(1);
            const delegate = (baseClient as any)[modelDelegateKey];
            const whereArg = (args as any)?.where;

            let beforeRecord: any = null;
            if (
              delegate &&
              whereArg &&
              (operation === 'update' || operation === 'upsert' || operation === 'delete')
            ) {
              try {
                beforeRecord = await delegate.findFirst({ where: whereArg });
              } catch {
                beforeRecord = null;
              }
            }

            const result = await query(args);

            let action: 'INSERT' | 'UPDATE' | 'DELETE' = 'UPDATE';
            if (operation === 'create' || operation === 'createMany' || operation === 'createManyAndReturn') {
              action = 'INSERT';
            } else if (operation === 'upsert') {
              action = beforeRecord ? 'UPDATE' : 'INSERT';
            } else if (operation === 'delete' || operation === 'deleteMany') {
              action = 'DELETE';
            }

            const ctx = getAuditContext();
            const actorMeta = ctx
              ? {
                  actorType: ctx.actorType,
                  userId: ctx.userId,
                  name: ctx.name,
                  email: ctx.email,
                  ip: ctx.ip,
                  path: ctx.path,
                }
              : { actorType: 'SYSTEM', name: 'Sistema' };

            const sanitizedBefore = beforeRecord
              ? (sanitizeForAudit(beforeRecord) as Record<string, unknown>)
              : undefined;

            const rawAfter =
              action === 'DELETE'
                ? { deleted: sanitizeForAudit(result), _actor: actorMeta }
                : {
                    ...(typeof result === 'object' && result !== null && !Array.isArray(result)
                      ? (sanitizeForAudit(result) as Record<string, unknown>)
                      : { result: sanitizeForAudit(result) }),
                    _actor: actorMeta,
                  };

            const entityTable = MODEL_TO_TABLE[model] || model.toLowerCase();
            const entityId = extractEntityId(
              Array.isArray(result) ? result[0] : result,
              beforeRecord ?? whereArg,
            );
            const userId =
              ctx?.actorType === 'USER' && ctx.userId && /^\d+$/.test(ctx.userId)
                ? BigInt(ctx.userId)
                : undefined;

            try {
              await baseClient.audit.create({
                data: {
                  entity: entityTable,
                  entityId,
                  action,
                  before: (sanitizedBefore as Prisma.InputJsonValue) ?? undefined,
                  after: (rawAfter as Prisma.InputJsonValue) ?? undefined,
                  userId,
                },
              });
            } catch (err) {
              baseClient.logger.warn(
                `Auditoría automática omitida (${entityTable}/${action}): ${(err as Error)?.message}`,
              );
            }

            return result;
          },
        },
      },
    });

    return new Proxy(this, {
      get(target, prop, receiver) {
        if (
          prop === 'onModuleInit' ||
          prop === 'onModuleDestroy' ||
          prop === '$connect' ||
          prop === '$disconnect' ||
          prop === 'logger'
        ) {
          const val = Reflect.get(target, prop, target);
          return typeof val === 'function' ? val.bind(target) : val;
        }
        if (prop in extended) {
          const val = Reflect.get(extended as object, prop, extended);
          return typeof val === 'function' ? val.bind(extended) : val;
        }
        return Reflect.get(target, prop, receiver);
      },
    }) as PrismaService;
  }

  async onModuleInit() {
    const maxAttempts = 5;
    let delayMs = 2000;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await this.$connect();
        return;
      } catch (err) {
        if (attempt === maxAttempts) {
          this.logger.error('No se pudo conectar a PostgreSQL tras múltiples intentos.');
          throw err;
        }
        this.logger.warn(
          `Error conectando a PostgreSQL (intento ${attempt}/${maxAttempts}). Reintentando en ${delayMs}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 2;
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
