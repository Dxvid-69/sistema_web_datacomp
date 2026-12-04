import { AuthTokens, JwtPayload } from '../../../domain/enums/actor-type.enum';

export interface TokenIssuerPort {
  issueTokens(payload: JwtPayload): Promise<AuthTokens>;
  verifyRefreshToken(token: string): Promise<JwtPayload>;
}

export const TOKEN_ISSUER = Symbol('TOKEN_ISSUER');
