"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('app', () => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    corsOrigin: process.env.CORS_ORIGIN || '*',
    encryptionKey: process.env.DATA_ENCRYPTION_KEY || 'default_datacomp_secret_key_32b!',
    reservationTtlMinutes: parseInt(process.env.STOCK_RESERVATION_TTL_MINUTES || '15', 10),
}));
//# sourceMappingURL=app.config.js.map