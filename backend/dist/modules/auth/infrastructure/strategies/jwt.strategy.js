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
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const prisma_service_1 = require("../../../../infrastructure/database/prisma.service");
const actor_type_enum_1 = require("../../domain/enums/actor-type.enum");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    configService;
    prisma;
    actorCache = new Map();
    cacheTtlMs = 30_000;
    constructor(configService, prisma) {
        super({
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get('jwt.secret') || 'datacomp_jwt_secret',
        });
        this.configService = configService;
        this.prisma = prisma;
    }
    async validate(payload) {
        if (!payload || !payload.sub || !payload.actorType) {
            throw new common_1.UnauthorizedException('Token inválido.');
        }
        const cacheKey = `${payload.actorType}:${payload.sub}`;
        const now = Date.now();
        const cached = this.actorCache.get(cacheKey);
        if (cached && cached.expiresAt > now) {
            return cached.value;
        }
        const id = BigInt(payload.sub);
        if (payload.actorType === actor_type_enum_1.ActorType.USER) {
            const user = await this.prisma.user.findUnique({
                where: { id },
                include: { userRoles: { include: { role: true } } },
            });
            if (!user || !user.active) {
                throw new common_1.UnauthorizedException('Usuario inactivo o no encontrado.');
            }
            const roles = user.userRoles.map((ur) => ur.role.code);
            const actor = {
                sub: user.id.toString(),
                email: user.email,
                name: user.name,
                actorType: actor_type_enum_1.ActorType.USER,
                roles,
            };
            this.actorCache.set(cacheKey, { value: actor, expiresAt: now + this.cacheTtlMs });
            return actor;
        }
        else if (payload.actorType === actor_type_enum_1.ActorType.CUSTOMER) {
            const customer = await this.prisma.customer.findUnique({
                where: { id },
            });
            if (!customer || !customer.active) {
                throw new common_1.UnauthorizedException('Cliente inactivo o no encontrado.');
            }
            const actor = {
                sub: customer.id.toString(),
                email: customer.email,
                name: customer.name,
                actorType: actor_type_enum_1.ActorType.CUSTOMER,
            };
            this.actorCache.set(cacheKey, { value: actor, expiresAt: now + this.cacheTtlMs });
            return actor;
        }
        throw new common_1.UnauthorizedException('Tipo de actor no soportado.');
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map