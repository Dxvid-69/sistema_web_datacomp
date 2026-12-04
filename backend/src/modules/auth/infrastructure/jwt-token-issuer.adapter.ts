import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthTokens, JwtPayload } from '../domain/enums/actor-type.enum';
import { TokenIssuerPort } from '../application/ports/outbound/token-issuer.port';

@Injectable()
export class JwtTokenIssuerAdapter implements TokenIssuerPort {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async issueTokens(payload: JwtPayload): Promise<AuthTokens> {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: payload.sub,
        email: payload.email,
        actorType: payload.actorType,
        roles: payload.roles,
        name: payload.name,
      },
      {
        secret: this.configService.get<string>('jwt.secret') || 'datacomp_jwt_secret',
        expiresIn: (this.configService.get<string>('jwt.expiration') || '15m') as any,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: payload.sub,
        email: payload.email,
        actorType: payload.actorType,
      },
      {
        secret: this.configService.get<string>('jwt.refreshSecret') || 'datacomp_refresh_jwt_secret',
        expiresIn: (this.configService.get<string>('jwt.refreshExpiration') || '7d') as any,
      },
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: this.configService.get<string>('jwt.expiration', '15m'),
    };
  }

  async verifyRefreshToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.get<string>('jwt.refreshSecret') || 'datacomp_refresh_jwt_secret',
      });
    } catch {
      throw new UnauthorizedException('Token de actualización inválido o expirado.');
    }
  }
}
