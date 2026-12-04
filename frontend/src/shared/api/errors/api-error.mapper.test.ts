import { describe, it, expect } from 'vitest';
import { mapAxiosErrorToApiError } from './api-error.mapper';
import { AxiosError } from 'axios';

describe('mapAxiosErrorToApiError', () => {
  it('maps RFC 7807 Problem Details correctly', () => {
    const axiosError = {
      isAxiosError: true,
      response: {
        status: 400,
        statusText: 'Bad Request',
        data: {
          type: 'https://datacomp.pe/errors/invalid-credentials',
          title: 'Credenciales inválidas',
          status: 400,
          detail: 'Correo o contraseña incorrectos',
          instance: '/api/v1/auth/customer/login',
          errors: { email: ['Formato inválido'] },
        },
      },
    } as unknown as AxiosError;

    const result = mapAxiosErrorToApiError(axiosError);
    expect(result.status).toBe(400);
    expect(result.code).toBe('https://datacomp.pe/errors/invalid-credentials');
    expect(result.detail).toBe('Correo o contraseña incorrectos');
    expect(result.instance).toBe('/api/v1/auth/customer/login');
    expect(result.errors?.email).toContain('Formato inválido');
  });

  it('handles network errors with fallback', () => {
    const networkError = {
      isAxiosError: true,
      message: 'Network Error',
    } as unknown as AxiosError;

    const result = mapAxiosErrorToApiError(networkError);
    expect(result.status).toBe(0);
    expect(result.code).toBe('ERR_NETWORK');
    expect(result.detail).toContain('No se pudo conectar con el servidor');
  });

  it('handles timeout errors', () => {
    const timeoutError = {
      isAxiosError: true,
      code: 'ECONNABORTED',
      message: 'timeout of 10000ms exceeded',
    } as unknown as AxiosError;

    const result = mapAxiosErrorToApiError(timeoutError);
    expect(result.status).toBe(408);
    expect(result.code).toBe('ERR_TIMEOUT');
  });
});
