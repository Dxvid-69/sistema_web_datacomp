import { AxiosError } from 'axios';
import { ApiError } from './api-error';
import { ProblemDetails } from '../contracts/problem-details.dto';

export function mapAxiosErrorToApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  const axiosError = error as AxiosError<ProblemDetails>;

  if (axiosError.response?.data && typeof axiosError.response.data === 'object') {
    const data = axiosError.response.data;
    return new ApiError({
      type: data.type || `ERR_HTTP_${axiosError.response.status}`,
      title: data.title || axiosError.message,
      status: data.status || axiosError.response.status || 500,
      detail: data.detail || axiosError.message,
      instance: data.instance || axiosError.config?.url,
      timestamp: data.timestamp || new Date().toISOString(),
      errors: data.errors,
    });
  }

  if (axiosError.code === 'ECONNABORTED' || axiosError.message.includes('timeout')) {
    return new ApiError({
      type: 'ERR_TIMEOUT',
      title: 'Tiempo de espera agotado',
      status: 408,
      detail: 'El servidor tardó demasiado en responder. Por favor reintenta.',
    });
  }

  if (!axiosError.response) {
    return new ApiError({
      type: 'ERR_NETWORK',
      title: 'Error de conexión',
      status: 0,
      detail: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
    });
  }

  return new ApiError({
    type: 'ERR_UNKNOWN',
    title: 'Error inesperado',
    status: axiosError.response?.status || 500,
    detail: axiosError.message || 'Ocurrió un error inesperado',
  });
}
