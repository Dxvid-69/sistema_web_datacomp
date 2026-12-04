declare const _default: (() => {
    nodeEnv: string;
    port: number;
    corsOrigin: string;
    encryptionKey: string;
    reservationTtlMinutes: number;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    nodeEnv: string;
    port: number;
    corsOrigin: string;
    encryptionKey: string;
    reservationTtlMinutes: number;
}>;
export default _default;
