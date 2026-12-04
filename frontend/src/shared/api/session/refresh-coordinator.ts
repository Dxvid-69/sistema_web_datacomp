import axios from 'axios';
import { API_BASE_URL } from '@/shared/config/api.config';
import { SessionContext, tokenStorage } from './token-storage';

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn?: string;
}

class RefreshCoordinator {
  private activeRefreshes: Map<SessionContext, Promise<string | null>> = new Map();

  async refreshToken(context: SessionContext): Promise<string | null> {
    const existingPromise = this.activeRefreshes.get(context);
    if (existingPromise) {
      return existingPromise;
    }

    const refreshPromise = (async () => {
      try {
        const refreshToken = tokenStorage.getRefreshToken(context);
        if (!refreshToken) {
          tokenStorage.clearSession(context);
          return null;
        }

        const response = await axios.post<RefreshResponse>(
          `${API_BASE_URL}/auth/refresh`,
          { refreshToken },
          { headers: { 'Content-Type': 'application/json' }, timeout: 10000 }
        );

        if (response.data?.accessToken) {
          tokenStorage.setSession(
            context,
            response.data.accessToken,
            response.data.refreshToken || refreshToken
          );
          return response.data.accessToken;
        }

        tokenStorage.clearSession(context);
        return null;
      } catch (error) {
        console.warn(`[RefreshCoordinator] Refresh token failed for ${context}:`, error);
        tokenStorage.clearSession(context);
        return null;
      } finally {
        this.activeRefreshes.delete(context);
      }
    })();

    this.activeRefreshes.set(context, refreshPromise);
    return refreshPromise;
  }
}

export const refreshCoordinator = new RefreshCoordinator();
