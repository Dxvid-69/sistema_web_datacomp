import { createHttpClient } from './create-http-client';
import { tokenStorage } from '../session/token-storage';

export const publicClient = createHttpClient();

// Inyectar cabecera guest token si existe para compras de invitado
publicClient.interceptors.request.use((config) => {
  const guestToken = tokenStorage.getGuestToken();
  if (guestToken && !config.headers['x-guest-token']) {
    config.headers['x-guest-token'] = guestToken;
  }
  return config;
});
