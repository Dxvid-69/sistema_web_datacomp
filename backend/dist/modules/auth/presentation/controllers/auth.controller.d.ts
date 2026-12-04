import { AuthService } from '../../application/services/auth.service';
import { RegisterCustomerRequestDto } from '../dto/request/register-customer.request.dto';
import { LoginRequestDto } from '../dto/request/login.request.dto';
import { RefreshRequestDto } from '../dto/request/refresh.request.dto';
import { GoogleLoginRequestDto } from '../dto/request/google-login.request.dto';
import { ForgotPasswordRequestDto, ResetPasswordRequestDto, VerifyResetCodeRequestDto } from '../dto/request/password-recovery.request.dto';
import { AuthResponseDto } from '../dto/response/auth.response.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterCustomerRequestDto): Promise<AuthResponseDto>;
    loginCustomer(dto: LoginRequestDto): Promise<AuthResponseDto>;
    loginAdmin(dto: LoginRequestDto): Promise<AuthResponseDto>;
    refresh(dto: RefreshRequestDto): Promise<import("../../domain/enums/actor-type.enum").AuthTokens>;
    getGoogleConfig(): {
        enabled: boolean;
        clientId: string | null;
    };
    googleLogin(dto: GoogleLoginRequestDto): Promise<AuthResponseDto>;
    forgotPassword(dto: ForgotPasswordRequestDto): Promise<{
        ok: boolean;
        message: string;
    }>;
    verifyResetCode(dto: VerifyResetCodeRequestDto): Promise<{
        ok: boolean;
        message: string;
    }>;
    resetPassword(dto: ResetPasswordRequestDto): Promise<{
        ok: boolean;
        message: string;
    }>;
}
