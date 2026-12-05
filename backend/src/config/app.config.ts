import { registerAs } from '@nestjs/config';

export function resolveFrontendOrigin(): string {
  return (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').replace(/\/+$/, '');
}

export function resolveCorsOrigins(isProd: boolean): string[] | false {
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

export default registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  frontendOrigin: resolveFrontendOrigin(),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  encryptionKey: process.env.DATA_ENCRYPTION_KEY || 'default_datacomp_secret_key_32b!',
  reservationTtlMinutes: parseInt(process.env.STOCK_RESERVATION_TTL_MINUTES || '15', 10),
}));
