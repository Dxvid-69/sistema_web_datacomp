import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  Optional,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { randomInt } from 'crypto';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { EmailService } from '../../../notifications/application/services/email.service';
import { ActorType, AuthTokens } from '../../domain/enums/actor-type.enum';
import { PASSWORD_HASHER, PasswordHasherPort } from '../ports/outbound/password-hasher.port';
import { TOKEN_ISSUER, TokenIssuerPort } from '../ports/outbound/token-issuer.port';
import {
  GOOGLE_TOKEN_VERIFIER,
  GoogleTokenVerifierPort,
} from '../ports/outbound/google-token-verifier.port';
import { RegisterCustomerRequestDto } from '../../presentation/dto/request/register-customer.request.dto';
import { LoginRequestDto } from '../../presentation/dto/request/login.request.dto';
import { GoogleLoginRequestDto } from '../../presentation/dto/request/google-login.request.dto';
import { AuthResponseDto } from '../../presentation/dto/response/auth.response.dto';

interface PasswordResetEntry {
  code: string;
  expiresAt: number;
  attempts: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly passwordResetStore = new Map<string, PasswordResetEntry>();
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasherPort,
    @Inject(TOKEN_ISSUER) private readonly tokenIssuer: TokenIssuerPort,
    @Inject(GOOGLE_TOKEN_VERIFIER) private readonly googleTokenVerifier: GoogleTokenVerifierPort,
    @Optional() private readonly emailService?: EmailService,
  ) {}

  getGoogleAuthConfig(): { enabled: boolean; clientId: string | null } {
    const clientId = this.googleTokenVerifier.getClientId();
    return {
      enabled: Boolean(clientId),
      clientId,
    };
  }

  async registerCustomer(dto: RegisterCustomerRequestDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.prisma.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, registered: true },
    });

    if (existing) {
      throw new ConflictException('Ya existe una cuenta registrada con este correo electrónico.');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    const customer = await this.prisma.customer.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
        phone: dto.phone?.trim(),
        documentType: dto.documentType,
        documentNumber: dto.documentNumber?.trim(),
        registered: true,
        active: true,
      },
    });

    const tokens = await this.tokenIssuer.issueTokens({
      sub: customer.id.toString(),
      email: customer.email!,
      name: customer.name,
      actorType: ActorType.CUSTOMER,
    });

    return {
      ...tokens,
      user: {
        id: customer.id.toString(),
        name: customer.name,
        email: customer.email!,
        actorType: ActorType.CUSTOMER,
      },
    };
  }

  async loginCustomer(dto: LoginRequestDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase();

    const customer = await this.prisma.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, registered: true },
    });

    if (!customer || !customer.passwordHash) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    if (!customer.active) {
      throw new UnauthorizedException('La cuenta se encuentra inactiva. Contacte a soporte.');
    }

    const isValid = await this.passwordHasher.compare(dto.password, customer.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const tokens = await this.tokenIssuer.issueTokens({
      sub: customer.id.toString(),
      email: customer.email!,
      name: customer.name,
      actorType: ActorType.CUSTOMER,
    });

    return {
      ...tokens,
      user: {
        id: customer.id.toString(),
        name: customer.name,
        email: customer.email!,
        actorType: ActorType.CUSTOMER,
      },
    };
  }

  async loginAdmin(dto: LoginRequestDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
      include: { userRoles: { include: { role: true } } },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    if (!user.active) {
      throw new UnauthorizedException('Usuario inactivo o suspendido.');
    }

    const isValid = await this.passwordHasher.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const roles = user.userRoles.map((ur) => ur.role.code);

    const tokens = await this.tokenIssuer.issueTokens({
      sub: user.id.toString(),
      email: user.email,
      name: user.name,
      actorType: ActorType.USER,
      roles,
    });

    return {
      ...tokens,
      user: {
        id: user.id.toString(),
        name: user.name,
        email: user.email,
        actorType: ActorType.USER,
        roles,
      },
    };
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const payload = await this.tokenIssuer.verifyRefreshToken(refreshToken);

    if (payload.actorType === ActorType.USER) {
      const user = await this.prisma.user.findUnique({
        where: { id: BigInt(payload.sub) },
        include: { userRoles: { include: { role: true } } },
      });

      if (!user || !user.active) {
        throw new UnauthorizedException('Usuario no válido o inactivo.');
      }

      return this.tokenIssuer.issueTokens({
        sub: user.id.toString(),
        email: user.email,
        name: user.name,
        actorType: ActorType.USER,
        roles: user.userRoles.map((ur) => ur.role.code),
      });
    } else {
      const customer = await this.prisma.customer.findUnique({
        where: { id: BigInt(payload.sub) },
      });

      if (!customer || !customer.active) {
        throw new UnauthorizedException('Cliente no válido o inactivo.');
      }

      return this.tokenIssuer.issueTokens({
        sub: customer.id.toString(),
        email: customer.email!,
        name: customer.name,
        actorType: ActorType.CUSTOMER,
      });
    }
  }

  async loginWithGoogle(dto: GoogleLoginRequestDto): Promise<AuthResponseDto> {
    const profile = await this.googleTokenVerifier.verify({
      credential: dto.credential,
      accessToken: dto.accessToken,
    });

    const email = profile.email.trim().toLowerCase();

    const customer = await this.prisma.$transaction(async (tx) => {
      const identity = await tx.customerIdentity.findUnique({
        where: {
          provider_providerUserId: {
            provider: 'GOOGLE',
            providerUserId: profile.sub,
          },
        },
        include: { customer: true },
      });

      if (identity?.customer) {
        if (!identity.customer.registered || !identity.customer.emailVerifiedAt) {
          return tx.customer.update({
            where: { id: identity.customer.id },
            data: {
              registered: true,
              emailVerifiedAt: identity.customer.emailVerifiedAt ?? new Date(),
            },
          });
        }
        return identity.customer;
      }

      let foundCustomer = await tx.customer.findFirst({
        where: { email: { equals: email, mode: 'insensitive' } },
      });

      if (!foundCustomer) {
        foundCustomer = await tx.customer.create({
          data: {
            name: profile.name,
            email,
            registered: true,
            emailVerifiedAt: new Date(),
            active: true,
          },
        });
      } else if (!foundCustomer.registered || !foundCustomer.emailVerifiedAt) {
        foundCustomer = await tx.customer.update({
          where: { id: foundCustomer.id },
          data: {
            registered: true,
            emailVerifiedAt: foundCustomer.emailVerifiedAt ?? new Date(),
            name: foundCustomer.name || profile.name,
          },
        });
      }

      await tx.customerIdentity.upsert({
        where: {
          customerId_provider: {
            customerId: foundCustomer.id,
            provider: 'GOOGLE',
          },
        },
        update: {
          providerUserId: profile.sub,
        },
        create: {
          customerId: foundCustomer.id,
          provider: 'GOOGLE',
          providerUserId: profile.sub,
        },
      });

      return foundCustomer;
    });

    if (!customer.active) {
      throw new UnauthorizedException('La cuenta se encuentra inactiva. Contacte a soporte.');
    }

    const tokens = await this.tokenIssuer.issueTokens({
      sub: customer.id.toString(),
      email: customer.email!,
      name: customer.name,
      actorType: ActorType.CUSTOMER,
    });

    return {
      ...tokens,
      user: {
        id: customer.id.toString(),
        name: customer.name,
        email: customer.email!,
        actorType: ActorType.CUSTOMER,
      },
    };
  }

  async requestPasswordReset(
    rawEmail: string,
  ): Promise<{ ok: boolean; message: string }> {
    const email = rawEmail.trim().toLowerCase();

    const customer = await this.prisma.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, registered: true },
      include: { identities: true },
    });

    if (!customer) {
      throw new BadRequestException(
        'No existe una cuenta registrada con ese correo electrónico.',
      );
    }

    if (!customer.active) {
      throw new UnauthorizedException('La cuenta se encuentra inactiva. Contacte a soporte.');
    }

    // Solo cuentas registradas de forma nativa (con contraseña propia), NO cuentas Google
    if (!customer.passwordHash) {
      const hasGoogle = customer.identities.some((id) => id.provider === 'GOOGLE');
      throw new BadRequestException(
        hasGoogle
          ? 'Esta cuenta se registró con Google. Por favor inicia sesión usando el botón de Google.'
          : 'Esta cuenta no tiene una contraseña nativa configurada.',
      );
    }

    if (!this.emailService?.isConfigured()) {
      throw new ServiceUnavailableException(
        'El servicio de envío de correos no está configurado. No se pudo enviar el código de verificación.',
      );
    }

    const code = String(randomInt(100000, 1000000));
    const emailSent = await this.emailService.sendPasswordResetCodeEmail(email, code);

    if (!emailSent) {
      throw new ServiceUnavailableException(
        'No se pudo enviar el correo de verificación en este momento. Verifica la configuración SMTP e inténtalo nuevamente.',
      );
    }

    this.passwordResetStore.set(email, {
      code,
      expiresAt: Date.now() + 15 * 60 * 1000,
      attempts: 0,
    });

    this.logger.log(`Código de recuperación enviado por correo a cuenta nativa ${email}`);

    return {
      ok: true,
      message: 'Se envió un código de verificación a tu correo electrónico.',
    };
  }

  async verifyResetCode(
    rawEmail: string,
    code: string,
  ): Promise<{ ok: boolean; message: string }> {
    const email = rawEmail.trim().toLowerCase();
    const entry = this.passwordResetStore.get(email);

    if (!entry || entry.expiresAt < Date.now()) {
      this.passwordResetStore.delete(email);
      throw new BadRequestException(
        'El código de recuperación ha expirado o no fue solicitado.',
      );
    }

    if (entry.attempts >= 5) {
      this.passwordResetStore.delete(email);
      throw new BadRequestException(
        'Superaste el máximo de intentos permitidos. Solicita un nuevo código.',
      );
    }

    if (entry.code !== code.trim()) {
      entry.attempts += 1;
      throw new BadRequestException('El código de verificación es incorrecto.');
    }

    return {
      ok: true,
      message: 'Código verificado correctamente. Ahora ingresa tu nueva contraseña.',
    };
  }

  async resetPassword(
    rawEmail: string,
    code: string,
    newPassword: string,
  ): Promise<{ ok: boolean; message: string }> {
    const email = rawEmail.trim().toLowerCase();
    const entry = this.passwordResetStore.get(email);

    if (!entry || entry.expiresAt < Date.now()) {
      this.passwordResetStore.delete(email);
      throw new BadRequestException(
        'El código de recuperación ha expirado o no fue solicitado.',
      );
    }

    if (entry.attempts >= 5) {
      this.passwordResetStore.delete(email);
      throw new BadRequestException(
        'Superaste el máximo de intentos permitidos. Solicita un nuevo código.',
      );
    }

    if (entry.code !== code.trim()) {
      entry.attempts += 1;
      throw new BadRequestException('El código de verificación es incorrecto.');
    }

    const customer = await this.prisma.customer.findFirst({
      where: { email: { equals: email, mode: 'insensitive' }, registered: true },
    });

    if (!customer || !customer.passwordHash) {
      this.passwordResetStore.delete(email);
      throw new BadRequestException(
        'La recuperación de contraseña solo está disponible para cuentas nativas.',
      );
    }

    const newHash = await this.passwordHasher.hash(newPassword);
    await this.prisma.customer.update({
      where: { id: customer.id },
      data: { passwordHash: newHash },
    });

    this.passwordResetStore.delete(email);
    return {
      ok: true,
      message: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión.',
    };
  }
}
