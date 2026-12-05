"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveFrontendOrigin = resolveFrontendOrigin;
exports.resolveCorsOrigins = resolveCorsOrigins;
const config_1 = require("@nestjs/config");
function resolveFrontendOrigin() {
    return (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').replace(/\/+$/, '');
}
function resolveCorsOrigins(isProd) {
    const rawCors = process.env.CORS_ORIGIN || '';
    const explicit = rawCors
        .split(',')
        .map((s) => s.trim().replace(/\/+$/, ''))
        .filter((s) => Boolean(s) && s !== '*');
    if (explicit.length > 0) {
        return explicit;
    }
    if (isProd) {
        return false;
    }
    return Array.from(new Set([resolveFrontendOrigin(), 'http://localhost:5173', 'http://localhost']));
}
exports.default = (0, config_1.registerAs)('app', () => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    frontendOrigin: resolveFrontendOrigin(),
    corsOrigin: process.env.CORS_ORIGIN || '*',
    encryptionKey: process.env.DATA_ENCRYPTION_KEY || 'default_datacomp_secret_key_32b!',
    reservationTtlMinutes: parseInt(process.env.STOCK_RESERVATION_TTL_MINUTES || '15', 10),
}));
//# sourceMappingURL=app.config.js.map