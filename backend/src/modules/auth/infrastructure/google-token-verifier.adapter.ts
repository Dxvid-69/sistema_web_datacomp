import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPublicKey, JsonWebKey, verify as cryptoVerify } from 'crypto';
import {
  GoogleTokenVerifierPort,
  GoogleTokenVerifyInput,
  GoogleVerifiedProfile,
} from '../application/ports/outbound/google-token-verifier.port';

interface GoogleJwk extends JsonWebKey {
  kid: string;
  alg?: string;
  kty: string;
}

interface GoogleIdTokenPayload {
  iss?: string;
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
  exp?: number;
}

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_TOKENINFO_URL = 'https://www.googleapis.com/oauth2/v3/tokeninfo';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';
const VALID_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);

function isConfiguredClientId(value?: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/placeholder|replace_with|your_google/i.test(trimmed)) {
    return false;
  }
  return trimmed.endsWith('.apps.googleusercontent.com');
}

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const json = Buffer.from(padded, 'base64').toString('utf8');
  return JSON.parse(json) as T;
}

@Injectable()
export class GoogleOAuthTokenVerifierAdapter implements GoogleTokenVerifierPort {
  private readonly logger = new Logger(GoogleOAuthTokenVerifierAdapter.name);
  private jwksCache: { keys: GoogleJwk[]; expiresAt: number } | null = null;

  constructor(private readonly configService: ConfigService) {}

  getClientId(): string | null {
    const raw =
      this.configService.get<string>('GOOGLE_CLIENT_ID') ||
      process.env.GOOGLE_CLIENT_ID ||
      null;
    return isConfiguredClientId(raw) ? raw.trim() : null;
  }

  async verify(input: GoogleTokenVerifyInput): Promise<GoogleVerifiedProfile> {
    const clientId = this.getClientId();
    if (!clientId) {
      throw new ServiceUnavailableException(
        'El inicio de sesión con Google aún no está configurado en el servidor (falta GOOGLE_CLIENT_ID).',
      );
    }

    if (input.credential?.trim()) {
      return this.verifyIdToken(input.credential.trim(), clientId);
    }

    if (input.accessToken?.trim()) {
      return this.verifyAccessToken(input.accessToken.trim(), clientId);
    }

    throw new UnauthorizedException('Se requiere un token válido de Google para iniciar sesión.');
  }

  private async verifyIdToken(idToken: string, clientId: string): Promise<GoogleVerifiedProfile> {
    const segments = idToken.split('.');
    if (segments.length !== 3) {
      throw new UnauthorizedException('El ID Token de Google tiene un formato inválido.');
    }

    const [encodedHeader, encodedPayload, encodedSignature] = segments;
    let header: { alg?: string; kid?: string };
    let payload: GoogleIdTokenPayload;

    try {
      header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(encodedHeader);
      payload = decodeBase64UrlJson<GoogleIdTokenPayload>(encodedPayload);
    } catch {
      throw new UnauthorizedException('No se pudo decodificar el ID Token de Google.');
    }

    if (header.alg !== 'RS256' || !header.kid) {
      throw new UnauthorizedException('Algoritmo o clave de firma de Google no soportados.');
    }

    const jwk = await this.findGoogleJwk(header.kid);
    if (!jwk) {
      throw new UnauthorizedException('No se pudo validar la clave pública de Google.');
    }

    const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
    const signatureBuf = Buffer.from(
      encodedSignature.replace(/-/g, '+').replace(/_/g, '/'),
      'base64',
    );
    const signedData = Buffer.from(`${encodedHeader}.${encodedPayload}`, 'utf8');

    const isSignatureValid = cryptoVerify('RSA-SHA256', signedData, publicKey, signatureBuf);
    if (!isSignatureValid) {
      throw new UnauthorizedException('La firma criptográfica del token de Google no es válida.');
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= nowSeconds) {
      throw new UnauthorizedException('El token de Google ha expirado. Intenta nuevamente.');
    }

    if (!payload.iss || !VALID_ISSUERS.has(payload.iss)) {
      throw new UnauthorizedException('Emisor de token de Google no válido.');
    }

    if (payload.aud !== clientId) {
      throw new UnauthorizedException('El token de Google no corresponde a esta aplicación.');
    }

    const emailVerified = payload.email_verified === true || payload.email_verified === 'true';
    if (!payload.sub || !payload.email || !emailVerified) {
      throw new UnauthorizedException(
        'La cuenta de Google debe tener un correo electrónico verificado.',
      );
    }

    return {
      sub: payload.sub,
      email: payload.email.trim().toLowerCase(),
      emailVerified: true,
      name: (payload.name || payload.email.split('@')[0]).trim(),
      picture: payload.picture,
    };
  }

  private async verifyAccessToken(
    accessToken: string,
    clientId: string,
  ): Promise<GoogleVerifiedProfile> {
    let tokenInfoRes: Response;
    try {
      tokenInfoRes = await fetch(
        `${GOOGLE_TOKENINFO_URL}?access_token=${encodeURIComponent(accessToken)}`,
      );
    } catch (err) {
      this.logger.error('Error conectando con Google tokeninfo', err as Error);
      throw new ServiceUnavailableException(
        'No se pudo contactar a los servidores de autenticación de Google.',
      );
    }

    if (!tokenInfoRes.ok) {
      throw new UnauthorizedException('El token de acceso de Google es inválido o ha expirado.');
    }

    const tokenInfo = (await tokenInfoRes.json()) as {
      aud?: string;
      azp?: string;
      expires_in?: string | number;
      sub?: string;
      email?: string;
      email_verified?: string | boolean;
    };

    const audienceMatches = tokenInfo.aud === clientId || tokenInfo.azp === clientId;
    if (!audienceMatches) {
      throw new UnauthorizedException('El token de Google no corresponde a esta aplicación.');
    }

    const expiresIn = Number(tokenInfo.expires_in ?? 0);
    if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new UnauthorizedException('El token de acceso de Google ha expirado.');
    }

    let userInfoRes: Response;
    try {
      userInfoRes = await fetch(GOOGLE_USERINFO_URL, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch (err) {
      this.logger.error('Error conectando con Google userinfo', err as Error);
      throw new ServiceUnavailableException(
        'No se pudo obtener el perfil de usuario desde Google.',
      );
    }

    if (!userInfoRes.ok) {
      throw new UnauthorizedException('No se pudo validar el perfil de Google.');
    }

    const profile = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean | string;
      name?: string;
      given_name?: string;
      family_name?: string;
      picture?: string;
    };

    const emailVerified = profile.email_verified === true || profile.email_verified === 'true';
    if (!profile.sub || !profile.email || !emailVerified) {
      throw new UnauthorizedException(
        'Tu cuenta de Google debe tener un correo electrónico verificado.',
      );
    }

    const fullName =
      profile.name ||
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

  private async findGoogleJwk(kid: string): Promise<GoogleJwk | null> {
    const now = Date.now();
    if (this.jwksCache && this.jwksCache.expiresAt > now) {
      const cached = this.jwksCache.keys.find((k) => k.kid === kid);
      if (cached) return cached;
    }

    // Recargar JWKS de Google (puede haber rotado claves)
    try {
      const res = await fetch(GOOGLE_JWKS_URL);
      if (!res.ok) return null;
      const body = (await res.json()) as { keys?: GoogleJwk[] };
      const keys = Array.isArray(body.keys) ? body.keys : [];
      this.jwksCache = {
        keys,
        expiresAt: now + 60 * 60 * 1000, // 1 hora
      };
      return keys.find((k) => k.kid === kid) ?? null;
    } catch (err) {
      this.logger.error('Error obteniendo JWKS de Google', err as Error);
      return null;
    }
  }
}
