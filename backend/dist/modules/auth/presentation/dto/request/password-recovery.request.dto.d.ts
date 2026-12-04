export declare class ForgotPasswordRequestDto {
    email: string;
}
export declare class VerifyResetCodeRequestDto {
    email: string;
    code: string;
}
export declare class ResetPasswordRequestDto {
    email: string;
    code: string;
    newPassword: string;
}
