import { z } from 'zod';

const envSchema = z.object({
  origin: z
    .union([z.literal(''), z.string().url()])
    .default(''),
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
  whatsappNumber: z
    .string()
    .optional()
    .default(''),
});

const rawOrigin = import.meta.env.VITE_API_ORIGIN;
const resolvedOrigin =
  rawOrigin !== undefined ? rawOrigin : import.meta.env.DEV ? 'http://localhost:3000' : '';

const parsed = envSchema.safeParse({
  origin: resolvedOrigin,
  prefix: import.meta.env.VITE_API_PREFIX || '/api/v1',
  stripePublicKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || import.meta.env.VITE_STRIPE_PUBLIC_KEY,
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
});

export const apiConfig = parsed.success
  ? parsed.data
  : {
      origin: import.meta.env.DEV ? 'http://localhost:3000' : '',
      prefix: '/api/v1',
      stripePublicKey: '',
      googleClientId: '',
      whatsappNumber: '',
    };

export const API_BASE_URL = `${apiConfig.origin.replace(/\/+$/, '')}${apiConfig.prefix.replace(/\/+$/, '')}`;
