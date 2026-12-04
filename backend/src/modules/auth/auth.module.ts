import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './application/services/auth.service';
import { AuthController } from './presentation/controllers/auth.controller';
import { PASSWORD_HASHER } from './application/ports/outbound/password-hasher.port';
import { Argon2PasswordHasherAdapter } from './infrastructure/argon2-password-hasher.adapter';
import { TOKEN_ISSUER } from './application/ports/outbound/token-issuer.port';
import { JwtTokenIssuerAdapter } from './infrastructure/jwt-token-issuer.adapter';
import { GOOGLE_TOKEN_VERIFIER } from './application/ports/outbound/google-token-verifier.port';
import { GoogleOAuthTokenVerifierAdapter } from './infrastructure/google-token-verifier.adapter';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    NotificationsModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('jwt.secret') || 'datacomp_jwt_secret',
        signOptions: {
          expiresIn: (config.get<string>('jwt.expiration') || '15m') as any,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    {
      provide: PASSWORD_HASHER,
      useClass: Argon2PasswordHasherAdapter,
    },
    {
      provide: TOKEN_ISSUER,
      useClass: JwtTokenIssuerAdapter,
    },
    {
      provide: GOOGLE_TOKEN_VERIFIER,
      useClass: GoogleOAuthTokenVerifierAdapter,
    },
  ],
  exports: [AuthService, JwtStrategy, PASSWORD_HASHER, TOKEN_ISSUER, GOOGLE_TOKEN_VERIFIER],
})
export class AuthModule {}
