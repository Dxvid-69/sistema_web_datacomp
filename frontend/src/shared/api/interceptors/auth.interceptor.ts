import { InternalAxiosRequestConfig } from 'axios';
import { SessionContext, tokenStorage } from '../session/token-storage';

export function createAuthRequestInterceptor(context: SessionContext) {
  return (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = tokenStorage.getAccessToken(context);
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  };
}
