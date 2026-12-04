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
var GoogleOAuthTokenVerifierAdapter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleOAuthTokenVerifierAdapter = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_TOKENINFO_URL = 'https://www.googleapis.com/oauth2/v3/tokeninfo';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const VALID_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
function isConfiguredClientId(value) {
    if (!value)
        return false;
    const trimmed = value.trim();
    if (!trimmed)
        return false;
    if (/placeholder|replace_with|your_google/i.test(trimmed)) {
        return false;
    }
    return trimmed.endsWith('.apps.googleusercontent.com');
}
function decodeBase64UrlJson(segment) {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(json);
}
let GoogleOAuthTokenVerifierAdapter = GoogleOAuthTokenVerifierAdapter_1 = class GoogleOAuthTokenVerifierAdapter {
    configService;
    logger = new common_1.Logger(GoogleOAuthTokenVerifierAdapter_1.name);
    jwksCache = null;
    constructor(configService) {
        this.configService = configService;
    }
    getClientId() {
        const raw = this.configService.get('GOOGLE_CLIENT_ID') ||
            process.env.GOOGLE_CLIENT_ID ||
            null;
        return isConfiguredClientId(raw) ? raw.trim() : null;
    }
    async verify(input) {
        const clientId = this.getClientId();
        if (!clientId) {
            throw new common_1.ServiceUnavailableException('El inicio de sesión con Google aún no está configurado en el servidor (falta GOOGLE_CLIENT_ID).');
        }
        if (input.credential?.trim()) {
            return this.verifyIdToken(input.credential.trim(), clientId);
        }
        if (input.accessToken?.trim()) {
            return this.verifyAccessToken(input.accessToken.trim(), clientId);
        }
        throw new common_1.UnauthorizedException('Se requiere un token válido de Google para iniciar sesión.');
    }
    async verifyIdToken(idToken, clientId) {
        const segments = idToken.split('.');
        if (segments.length !== 3) {
            throw new common_1.UnauthorizedException('El ID Token de Google tiene un formato inválido.');
        }
        const [encodedHeader, encodedPayload, encodedSignature] = segments;
        let header;
        let payload;
        try {
            header = decodeBase64UrlJson(encodedHeader);
            payload = decodeBase64UrlJson(encodedPayload);
        }
        catch {
            throw new common_1.UnauthorizedException('No se pudo decodificar el ID Token de Google.');
        }
        if (header.alg !== 'RS256' || !header.kid) {
            throw new common_1.UnauthorizedException('Algoritmo o clave de firma de Google no soportados.');
        }
        const jwk = await this.findGoogleJwk(header.kid);
        if (!jwk) {
            throw new common_1.UnauthorizedException('No se pudo validar la clave pública de Google.');
        }
        const publicKey = (0, crypto_1.createPublicKey)({ key: jwk, format: 'jwk' });
        const signatureBuf = Buffer.from(encodedSignature.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
        const signedData = Buffer.from(`${encodedHeader}.${encodedPayload}`, 'utf8');
        const isSignatureValid = (0, crypto_1.verify)('RSA-SHA256', signedData, publicKey, signatureBuf);
        if (!isSignatureValid) {
            throw new common_1.UnauthorizedException('La firma criptográfica del token de Google no es válida.');
        }
        const nowSeconds = Math.floor(Date.now() / 1000);
        if (!payload.exp || payload.exp <= nowSeconds) {
            throw new common_1.UnauthorizedException('El token de Google ha expirado. Intenta nuevamente.');
        }
        if (!payload.iss || !VALID_ISSUERS.has(payload.iss)) {
            throw new common_1.UnauthorizedException('Emisor de token de Google no válido.');
        }
        if (payload.aud !== clientId) {
            throw new common_1.UnauthorizedException('El token de Google no corresponde a esta aplicación.');
        }
        const emailVerified = payload.email_verified === true || payload.email_verified === 'true';
        if (!payload.sub || !payload.email || !emailVerified) {
            throw new common_1.UnauthorizedException('La cuenta de Google debe tener un correo electrónico verificado.');
        }
        return {
            sub: payload.sub,
            email: payload.email.trim().toLowerCase(),
            emailVerified: true,
            name: (payload.name || payload.email.split('@')[0]).trim(),
            picture: payload.picture,
        };
    }
    async verifyAccessToken(accessToken, clientId) {
        let tokenInfoRes;
        try {
            tokenInfoRes = await fetch(`${GOOGLE_TOKENINFO_URL}?access_token=${encodeURIComponent(accessToken)}`);
        }
        catch (err) {
            this.logger.error('Error conectando con Google tokeninfo', err);
            throw new common_1.ServiceUnavailableException('No se pudo contactar a los servidores de autenticación de Google.');
        }
        if (!tokenInfoRes.ok) {
            throw new common_1.UnauthorizedException('El token de acceso de Google es inválido o ha expirado.');
        }
        const tokenInfo = (await tokenInfoRes.json());
        const audienceMatches = tokenInfo.aud === clientId || tokenInfo.azp === clientId;
        if (!audienceMatches) {
            throw new common_1.UnauthorizedException('El token de Google no corresponde a esta aplicación.');
        }
        const expiresIn = Number(tokenInfo.expires_in ?? 0);
        if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
            throw new common_1.UnauthorizedException('El token de acceso de Google ha expirado.');
        }
        let userInfoRes;
        try {
            userInfoRes = await fetch(GOOGLE_USERINFO_URL, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
        }
        catch (err) {
            this.logger.error('Error conectando con Google userinfo', err);
            throw new common_1.ServiceUnavailableException('No se pudo obtener el perfil de usuario desde Google.');
        }
        if (!userInfoRes.ok) {
            throw new common_1.UnauthorizedException('No se pudo validar el perfil de Google.');
        }
        const profile = (await userInfoRes.json());
        const emailVerified = profile.email_verified === true || profile.email_verified === 'true';
        if (!profile.sub || !profile.email || !emailVerified) {
            throw new common_1.UnauthorizedException('Tu cuenta de Google debe tener un correo electrónico verificado.');
        }
        const fullName = profile.name ||
            [profile.given_name, profile.family_name].filter(Boolean).join(' ') ||
            profile.email.split('@')[0];
        return {
            sub: profile.sub,
            email: profile.email.trim().toLowerCase(),
            emailVerified: true,
            name: fullName.trim(),
            picture: profile.picture,
        };
    }
    async findGoogleJwk(kid) {
        const now = Date.now();
        if (this.jwksCache && this.jwksCache.expiresAt > now) {
            const cached = this.jwksCache.keys.find((k) => k.kid === kid);
            if (cached)
                return cached;
        }
        try {
            const res = await fetch(GOOGLE_JWKS_URL);
            if (!res.ok)
                return null;
            const body = (await res.json());
            const keys = Array.isArray(body.keys) ? body.keys : [];
            this.jwksCache = {
                keys,
                expiresAt: now + 60 * 60 * 1000,
            };
            return keys.find((k) => k.kid === kid) ?? null;
        }
        catch (err) {
            this.logger.error('Error obteniendo JWKS de Google', err);
            return null;
        }
    }
};
exports.GoogleOAuthTokenVerifierAdapter = GoogleOAuthTokenVerifierAdapter;
exports.GoogleOAuthTokenVerifierAdapter = GoogleOAuthTokenVerifierAdapter = GoogleOAuthTokenVerifierAdapter_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], GoogleOAuthTokenVerifierAdapter);
//# sourceMappingURL=google-token-verifier.adapter.js.map