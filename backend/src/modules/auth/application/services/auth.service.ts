import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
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

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasherPort,
    @Inject(TOKEN_ISSUER) private readonly tokenIssuer: TokenIssuerPort,
    @Inject(GOOGLE_TOKEN_VERIFIER) private readonly googleTokenVerifier: GoogleTokenVerifierPort,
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
}
