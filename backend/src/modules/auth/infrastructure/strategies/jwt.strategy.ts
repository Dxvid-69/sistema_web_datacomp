import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { ActorType, JwtPayload } from '../../domain/enums/actor-type.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly actorCache = new Map<string, { value: any; expiresAt: number }>();
  private readonly cacheTtlMs = 30_000;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret') || 'datacomp_jwt_secret',
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload || !payload.sub || !payload.actorType) {
      throw new UnauthorizedException('Token inválido.');
    }

    const cacheKey = `${payload.actorType}:${payload.sub}`;
    const now = Date.now();
    const cached = this.actorCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    const id = BigInt(payload.sub);

    if (payload.actorType === ActorType.USER) {
      const user = await this.prisma.user.findUnique({
        where: { id },
        include: { userRoles: { include: { role: true } } },
      });

      if (!user || !user.active) {
        throw new UnauthorizedException('Usuario inactivo o no encontrado.');
      }

      const roles = user.userRoles.map((ur) => ur.role.code);
      const actor = {
        sub: user.id.toString(),
        email: user.email,
        name: user.name,
        actorType: ActorType.USER,
        roles,
      };
      this.actorCache.set(cacheKey, { value: actor, expiresAt: now + this.cacheTtlMs });
      return actor;
    } else if (payload.actorType === ActorType.CUSTOMER) {
      const customer = await this.prisma.customer.findUnique({
        where: { id },
      });

      if (!customer || !customer.active) {
        throw new UnauthorizedException('Cliente inactivo o no encontrado.');
      }

      const actor = {
        sub: customer.id.toString(),
        email: customer.email,
        name: customer.name,
        actorType: ActorType.CUSTOMER,
      };
      this.actorCache.set(cacheKey, { value: actor, expiresAt: now + this.cacheTtlMs });
      return actor;
    }

    throw new UnauthorizedException('Tipo de actor no soportado.');
  }
}
