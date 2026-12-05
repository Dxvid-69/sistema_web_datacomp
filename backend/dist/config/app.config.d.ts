export declare function resolveFrontendOrigin(): string;
export declare function resolveCorsOrigins(isProd: boolean): string[] | false;
declare const _default: (() => {
    nodeEnv: string;
    port: number;
    frontendOrigin: string;
    corsOrigin: string;
    encryptionKey: string;
    reservationTtlMinutes: number;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    nodeEnv: string;
    port: number;
    frontendOrigin: string;
    corsOrigin: string;
    encryptionKey: string;
    reservationTtlMinutes: number;
}>;
export default _default;
