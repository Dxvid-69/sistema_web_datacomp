import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'datacomp_jwt_secret',
  expiration: process.env.JWT_EXPIRATION || '15m',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'datacomp_refresh_jwt_secret',
  refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
}));
