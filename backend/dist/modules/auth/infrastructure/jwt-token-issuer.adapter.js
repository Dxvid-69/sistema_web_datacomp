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
exports.JwtTokenIssuerAdapter = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
let JwtTokenIssuerAdapter = class JwtTokenIssuerAdapter {
    jwtService;
    configService;
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async issueTokens(payload) {
        const accessToken = await this.jwtService.signAsync({
            sub: payload.sub,
            email: payload.email,
            actorType: payload.actorType,
            roles: payload.roles,
            name: payload.name,
        }, {
            secret: this.configService.get('jwt.secret') || 'datacomp_jwt_secret',
            expiresIn: (this.configService.get('jwt.expiration') || '15m'),
        });
        const refreshToken = await this.jwtService.signAsync({
            sub: payload.sub,
            email: payload.email,
            actorType: payload.actorType,
        }, {
            secret: this.configService.get('jwt.refreshSecret') || 'datacomp_refresh_jwt_secret',
            expiresIn: (this.configService.get('jwt.refreshExpiration') || '7d'),
        });
        return {
            accessToken,
            refreshToken,
            expiresIn: this.configService.get('jwt.expiration', '15m'),
        };
    }
    async verifyRefreshToken(token) {
        try {
            return await this.jwtService.verifyAsync(token, {
                secret: this.configService.get('jwt.refreshSecret') || 'datacomp_refresh_jwt_secret',
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Token de actualización inválido o expirado.');
        }
    }
};
exports.JwtTokenIssuerAdapter = JwtTokenIssuerAdapter;
exports.JwtTokenIssuerAdapter = JwtTokenIssuerAdapter = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], JwtTokenIssuerAdapter);
//# sourceMappingURL=jwt-token-issuer.adapter.js.map