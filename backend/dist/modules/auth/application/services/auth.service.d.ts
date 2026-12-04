import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { EmailService } from '../../../notifications/application/services/email.service';
import { AuthTokens } from '../../domain/enums/actor-type.enum';
import { PasswordHasherPort } from '../ports/outbound/password-hasher.port';
import { TokenIssuerPort } from '../ports/outbound/token-issuer.port';
import { GoogleTokenVerifierPort } from '../ports/outbound/google-token-verifier.port';
import { RegisterCustomerRequestDto } from '../../presentation/dto/request/register-customer.request.dto';
import { LoginRequestDto } from '../../presentation/dto/request/login.request.dto';
import { GoogleLoginRequestDto } from '../../presentation/dto/request/google-login.request.dto';
import { AuthResponseDto } from '../../presentation/dto/response/auth.response.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly passwordHasher;
    private readonly tokenIssuer;
    private readonly googleTokenVerifier;
    private readonly emailService?;
    private readonly logger;
    private readonly passwordResetStore;
    constructor(prisma: PrismaService, passwordHasher: PasswordHasherPort, tokenIssuer: TokenIssuerPort, googleTokenVerifier: GoogleTokenVerifierPort, emailService?: EmailService | undefined);
    getGoogleAuthConfig(): {
        enabled: boolean;
        clientId: string | null;
    };
    registerCustomer(dto: RegisterCustomerRequestDto): Promise<AuthResponseDto>;
    loginCustomer(dto: LoginRequestDto): Promise<AuthResponseDto>;
    loginAdmin(dto: LoginRequestDto): Promise<AuthResponseDto>;
    refreshToken(refreshToken: string): Promise<AuthTokens>;
    loginWithGoogle(dto: GoogleLoginRequestDto): Promise<AuthResponseDto>;
    requestPasswordReset(rawEmail: string): Promise<{
        ok: boolean;
        message: string;
    }>;
    verifyResetCode(rawEmail: string, code: string): Promise<{
        ok: boolean;
        message: string;
    }>;
    resetPassword(rawEmail: string, code: string, newPassword: string): Promise<{
        ok: boolean;
        message: string;
    }>;
}
