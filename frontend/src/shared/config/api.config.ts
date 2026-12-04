import { z } from 'zod';

const envSchema = z.object({
  origin: z
    .string()
    .url()
    .default('http://localhost:3000'),
  prefix: z
    .string()
    .regex(/^\/[a-zA-Z0-9/_-]*$/)
    .default('/api/v1'),
  stripePublicKey: z
    .string()
    .optional()
    .default(''),
  googleClientId: z
    .string()
    .optional()
    .default(''),
});

const parsed = envSchema.safeParse({
  origin: import.meta.env.VITE_API_ORIGIN || 'http://localhost:3000',
  prefix: import.meta.env.VITE_API_PREFIX || '/api/v1',
  stripePublicKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || import.meta.env.VITE_STRIPE_PUBLIC_KEY,
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
});

export const apiConfig = parsed.success
  ? parsed.data
  : {
      origin: 'http://localhost:3000',
      prefix: '/api/v1',
      stripePublicKey: '',
      googleClientId: '',
    };

export const API_BASE_URL = `${apiConfig.origin.replace(/\/+$/, '')}${apiConfig.prefix.replace(/\/+$/, '')}`;
