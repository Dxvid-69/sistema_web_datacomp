export declare enum ActorType {
    USER = "USER",
    CUSTOMER = "CUSTOMER"
}
export interface JwtPayload {
    sub: string;
    email: string;
    actorType: ActorType;
    roles?: string[];
    name?: string;
}
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: string;
}
