"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const email_service_1 = require("../../../notifications/application/services/email.service");
const actor_type_enum_1 = require("../../domain/enums/actor-type.enum");
const password_hasher_port_1 = require("../ports/outbound/password-hasher.port");
const token_issuer_port_1 = require("../ports/outbound/token-issuer.port");
const google_token_verifier_port_1 = require("../ports/outbound/google-token-verifier.port");
let AuthService = AuthService_1 = class AuthService {
    prisma;
    passwordHasher;
    tokenIssuer;
    googleTokenVerifier;
    emailService;
    logger = new common_1.Logger(AuthService_1.name);
    passwordResetStore = new Map();
    constructor(prisma, passwordHasher, tokenIssuer, googleTokenVerifier, emailService) {
        this.prisma = prisma;
        this.passwordHasher = passwordHasher;
        this.tokenIssuer = tokenIssuer;
        this.googleTokenVerifier = googleTokenVerifier;
        this.emailService = emailService;
    }
    getGoogleAuthConfig() {
        const clientId = this.googleTokenVerifier.getClientId();
        return {
            enabled: Boolean(clientId),
            clientId,
        };
    }
    async registerCustomer(dto) {
        const email = dto.email.trim().toLowerCase();
        const existing = await this.prisma.customer.findFirst({
            where: { email: { equals: email, mode: 'insensitive' }, registered: true },
        });
        if (existing) {
            throw new common_1.ConflictException('Ya existe una cuenta registrada con este correo electrónico.');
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
            email: customer.email,
            name: customer.name,
            actorType: actor_type_enum_1.ActorType.CUSTOMER,
        });
        return {
            ...tokens,
            user: {
                id: customer.id.toString(),
                name: customer.name,
                email: customer.email,
                actorType: actor_type_enum_1.ActorType.CUSTOMER,
            },
        };
    }
    async loginCustomer(dto) {
        const email = dto.email.trim().toLowerCase();
        const customer = await this.prisma.customer.findFirst({
            where: { email: { equals: email, mode: 'insensitive' }, registered: true },
        });
        if (!customer || !customer.passwordHash) {
            throw new common_1.UnauthorizedException('Credenciales inválidas.');
        }
        if (!customer.active) {
            throw new common_1.UnauthorizedException('La cuenta se encuentra inactiva. Contacte a soporte.');
        }
        const isValid = await this.passwordHasher.compare(dto.password, customer.passwordHash);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Credenciales inválidas.');
        }
        const tokens = await this.tokenIssuer.issueTokens({
            sub: customer.id.toString(),
            email: customer.email,
            name: customer.name,
            actorType: actor_type_enum_1.ActorType.CUSTOMER,
        });
        return {
            ...tokens,
            user: {
                id: customer.id.toString(),
                name: customer.name,
                email: customer.email,
                actorType: actor_type_enum_1.ActorType.CUSTOMER,
            },
        };
    }
    async loginAdmin(dto) {
        const email = dto.email.trim().toLowerCase();
        const user = await this.prisma.user.findFirst({
            where: { email: { equals: email, mode: 'insensitive' } },
            include: { userRoles: { include: { role: true } } },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Credenciales inválidas.');
        }
        if (!user.active) {
            throw new common_1.UnauthorizedException('Usuario inactivo o suspendido.');
        }
        const isValid = await this.passwordHasher.compare(dto.password, user.passwordHash);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Credenciales inválidas.');
        }
        const roles = user.userRoles.map((ur) => ur.role.code);
        const tokens = await this.tokenIssuer.issueTokens({
            sub: user.id.toString(),
            email: user.email,
            name: user.name,
            actorType: actor_type_enum_1.ActorType.USER,
            roles,
        });
        return {
            ...tokens,
            user: {
                id: user.id.toString(),
                name: user.name,
                email: user.email,
                actorType: actor_type_enum_1.ActorType.USER,
                roles,
            },
        };
    }
    async refreshToken(refreshToken) {
        const payload = await this.tokenIssuer.verifyRefreshToken(refreshToken);
        if (payload.actorType === actor_type_enum_1.ActorType.USER) {
            const user = await this.prisma.user.findUnique({
                where: { id: BigInt(payload.sub) },
                include: { userRoles: { include: { role: true } } },
            });
            if (!user || !user.active) {
                throw new common_1.UnauthorizedException('Usuario no válido o inactivo.');
            }
            return this.tokenIssuer.issueTokens({
                sub: user.id.toString(),
                email: user.email,
                name: user.name,
                actorType: actor_type_enum_1.ActorType.USER,
                roles: user.userRoles.map((ur) => ur.role.code),
            });
        }
        else {
            const customer = await this.prisma.customer.findUnique({
                where: { id: BigInt(payload.sub) },
            });
            if (!customer || !customer.active) {
                throw new common_1.UnauthorizedException('Cliente no válido o inactivo.');
            }
            return this.tokenIssuer.issueTokens({
                sub: customer.id.toString(),
                email: customer.email,
                name: customer.name,
                actorType: actor_type_enum_1.ActorType.CUSTOMER,
            });
        }
    }
    async loginWithGoogle(dto) {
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
            }
            else if (!foundCustomer.registered || !foundCustomer.emailVerifiedAt) {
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
            throw new common_1.UnauthorizedException('La cuenta se encuentra inactiva. Contacte a soporte.');
        }
        const tokens = await this.tokenIssuer.issueTokens({
            sub: customer.id.toString(),
            email: customer.email,
            name: customer.name,
            actorType: actor_type_enum_1.ActorType.CUSTOMER,
        });
        return {
            ...tokens,
            user: {
                id: customer.id.toString(),
                name: customer.name,
                email: customer.email,
                actorType: actor_type_enum_1.ActorType.CUSTOMER,
            },
        };
    }
    async requestPasswordReset(rawEmail) {
        const email = rawEmail.trim().toLowerCase();
        const customer = await this.prisma.customer.findFirst({
            where: { email: { equals: email, mode: 'insensitive' }, registered: true },
            include: { identities: true },
        });
        if (!customer) {
            throw new common_1.BadRequestException('No existe una cuenta registrada con ese correo electrónico.');
        }
        if (!customer.active) {
            throw new common_1.UnauthorizedException('La cuenta se encuentra inactiva. Contacte a soporte.');
        }
        if (!customer.passwordHash) {
            const hasGoogle = customer.identities.some((id) => id.provider === 'GOOGLE');
            throw new common_1.BadRequestException(hasGoogle
                ? 'Esta cuenta se registró con Google. Por favor inicia sesión usando el botón de Google.'
                : 'Esta cuenta no tiene una contraseña nativa configurada.');
        }
        if (!this.emailService?.isConfigured()) {
            throw new common_1.ServiceUnavailableException('El servicio de envío de correos no está configurado. No se pudo enviar el código de verificación.');
        }
        const code = String((0, crypto_1.randomInt)(100000, 1000000));
        const emailSent = await this.emailService.sendPasswordResetCodeEmail(email, code);
        if (!emailSent) {
            throw new common_1.ServiceUnavailableException('No se pudo enviar el correo de verificación en este momento. Verifica la configuración SMTP e inténtalo nuevamente.');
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
    async verifyResetCode(rawEmail, code) {
        const email = rawEmail.trim().toLowerCase();
        const entry = this.passwordResetStore.get(email);
        if (!entry || entry.expiresAt < Date.now()) {
            this.passwordResetStore.delete(email);
            throw new common_1.BadRequestException('El código de recuperación ha expirado o no fue solicitado.');
        }
        if (entry.attempts >= 5) {
            this.passwordResetStore.delete(email);
            throw new common_1.BadRequestException('Superaste el máximo de intentos permitidos. Solicita un nuevo código.');
        }
        if (entry.code !== code.trim()) {
            entry.attempts += 1;
            throw new common_1.BadRequestException('El código de verificación es incorrecto.');
        }
        return {
            ok: true,
            message: 'Código verificado correctamente. Ahora ingresa tu nueva contraseña.',
        };
    }
    async resetPassword(rawEmail, code, newPassword) {
        const email = rawEmail.trim().toLowerCase();
        const entry = this.passwordResetStore.get(email);
        if (!entry || entry.expiresAt < Date.now()) {
            this.passwordResetStore.delete(email);
            throw new common_1.BadRequestException('El código de recuperación ha expirado o no fue solicitado.');
        }
        if (entry.attempts >= 5) {
            this.passwordResetStore.delete(email);
            throw new common_1.BadRequestException('Superaste el máximo de intentos permitidos. Solicita un nuevo código.');
        }
        if (entry.code !== code.trim()) {
            entry.attempts += 1;
            throw new common_1.BadRequestException('El código de verificación es incorrecto.');
        }
        const customer = await this.prisma.customer.findFirst({
            where: { email: { equals: email, mode: 'insensitive' }, registered: true },
        });
        if (!customer || !customer.passwordHash) {
            this.passwordResetStore.delete(email);
            throw new common_1.BadRequestException('La recuperación de contraseña solo está disponible para cuentas nativas.');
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(password_hasher_port_1.PASSWORD_HASHER)),
    __param(2, (0, common_1.Inject)(token_issuer_port_1.TOKEN_ISSUER)),
    __param(3, (0, common_1.Inject)(google_token_verifier_port_1.GOOGLE_TOKEN_VERIFIER)),
    __param(4, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object, Object, Object, email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map