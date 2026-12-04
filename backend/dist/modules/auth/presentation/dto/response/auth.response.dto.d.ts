export declare class UserSummaryDto {
    id: string;
    name: string;
    email: string;
    actorType: string;
    roles?: string[];
}
export declare class AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
    user: UserSummaryDto;
}
