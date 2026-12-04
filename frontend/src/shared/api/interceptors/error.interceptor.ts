import { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { mapAxiosErrorToApiError } from '../errors/api-error.mapper';
import { SessionContext } from '../session/token-storage';
import { refreshCoordinator } from '../session/refresh-coordinator';

interface CustomRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export function createErrorResponseInterceptor(client: AxiosInstance, context?: SessionContext) {
  return async (error: AxiosError) => {
    const originalRequest = error.config as CustomRequestConfig | undefined;

    // Solo intentar refresh si hay contexto autenticado, es error 401 y no se ha reintentado
    if (
      context &&
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      const newAccessToken = await refreshCoordinator.refreshToken(context);
      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return client(originalRequest);
      }
    }

    throw mapAxiosErrorToApiError(error);
  };
}
