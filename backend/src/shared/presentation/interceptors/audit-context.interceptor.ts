import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import * as crypto from 'crypto';
import {
  AuditActorContext,
  runWithAuditContext,
} from '../../application/context/audit-context';

function tryDecodeVerifiedBearer(authHeader?: string): {
  sub?: string;
  email?: string;
  name?: string;
  actorType?: 'USER' | 'CUSTOMER';
} | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const secret = process.env.JWT_SECRET || 'datacomp_jwt_secret';
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${parts[0]}.${parts[1]}`)
      .digest('base64url');
    if (parts[2] !== expectedSig) return null;

    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (payload?.exp && Date.now() >= Number(payload.exp) * 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

@Injectable()
export class AuditContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest();
    const user =
      (req?.user as
        | {
            sub?: string | number;
            email?: string;
            name?: string;
            actorType?: 'USER' | 'CUSTOMER';
          }
        | undefined) ?? tryDecodeVerifiedBearer(req?.headers?.authorization);

    const actorContext: AuditActorContext = user?.sub
      ? {
          actorType: user.actorType === 'CUSTOMER' ? 'CUSTOMER' : 'USER',
          userId: String(user.sub),
          email: user.email,
          name: user.name || user.email || `ID ${user.sub}`,
          ip: req?.ip,
          method: req?.method,
          path: req?.originalUrl || req?.url,
        }
      : {
          actorType: 'PUBLIC',
          name: 'Visitante / Tienda',
          ip: req?.ip,
          method: req?.method,
          path: req?.originalUrl || req?.url,
        };

    return new Observable((subscriber) => {
      const subscription = runWithAuditContext(actorContext, () =>
        next.handle().subscribe({
          next: (val) => subscriber.next(val),
          error: (err) => subscriber.error(err),
          complete: () => subscriber.complete(),
        }),
      );
      return () => subscription.unsubscribe();
    });
  }
}
