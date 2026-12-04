import { ConfigService } from '@nestjs/config';
import { GoogleTokenVerifierPort, GoogleTokenVerifyInput, GoogleVerifiedProfile } from '../application/ports/outbound/google-token-verifier.port';
export declare class GoogleOAuthTokenVerifierAdapter implements GoogleTokenVerifierPort {
    private readonly configService;
    private readonly logger;
    private jwksCache;
    constructor(configService: ConfigService);
    getClientId(): string | null;
    verify(input: GoogleTokenVerifyInput): Promise<GoogleVerifiedProfile>;
    private verifyIdToken;
    private verifyAccessToken;
    private findGoogleJwk;
}
