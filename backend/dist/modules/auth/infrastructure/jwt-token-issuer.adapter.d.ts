import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthTokens, JwtPayload } from '../domain/enums/actor-type.enum';
import { TokenIssuerPort } from '../application/ports/outbound/token-issuer.port';
export declare class JwtTokenIssuerAdapter implements TokenIssuerPort {
    private readonly jwtService;
    private readonly configService;
    constructor(jwtService: JwtService, configService: ConfigService);
    issueTokens(payload: JwtPayload): Promise<AuthTokens>;
    verifyRefreshToken(token: string): Promise<JwtPayload>;
}
