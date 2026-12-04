import axios, { AxiosInstance, CreateAxiosDefaults } from 'axios';
import { API_BASE_URL } from '@/shared/config/api.config';
import { SessionContext } from '../session/token-storage';
import { createAuthRequestInterceptor } from '../interceptors/auth.interceptor';
import { createErrorResponseInterceptor } from '../interceptors/error.interceptor';

export function createHttpClient(options?: {
  context?: SessionContext;
  defaults?: CreateAxiosDefaults;
}): AxiosInstance {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    ...options?.defaults,
  });

  if (options?.context) {
    instance.interceptors.request.use(createAuthRequestInterceptor(options.context));
  }

  instance.interceptors.response.use(
    (response) => response,
    createErrorResponseInterceptor(instance, options?.context)
  );

  return instance;
}
