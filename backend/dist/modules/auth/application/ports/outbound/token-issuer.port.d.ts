import { AuthTokens, JwtPayload } from '../../../domain/enums/actor-type.enum';
export interface TokenIssuerPort {
    issueTokens(payload: JwtPayload): Promise<AuthTokens>;
    verifyRefreshToken(token: string): Promise<JwtPayload>;
}
export declare const TOKEN_ISSUER: unique symbol;
