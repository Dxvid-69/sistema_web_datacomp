export type SessionContext = 'customer' | 'admin';

const STORAGE_KEYS = {
  customer: {
    access: 'datacomp_customer_access_token',
    refresh: 'datacomp_customer_refresh_token',
  },
  admin: {
    access: 'datacomp_admin_access_token',
    refresh: 'datacomp_admin_refresh_token',
  },
  guestToken: 'datacomp_guest_cart_token',
};

export const tokenStorage = {
  getAccessToken(context: SessionContext): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS[context].access);
    } catch {
      return null;
    }
  },

  setAccessToken(context: SessionContext, token: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS[context].access, token);
    } catch (e) {
      console.error('Error saving access token:', e);
    }
  },

  getRefreshToken(context: SessionContext): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS[context].refresh);
    } catch {
      return null;
    }
  },

  setRefreshToken(context: SessionContext, token: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS[context].refresh, token);
    } catch (e) {
      console.error('Error saving refresh token:', e);
    }
  },

  setSession(context: SessionContext, accessToken: string, refreshToken: string): void {
    this.setAccessToken(context, accessToken);
    this.setRefreshToken(context, refreshToken);
  },

  clearSession(context: SessionContext): void {
    try {
      localStorage.removeItem(STORAGE_KEYS[context].access);
      localStorage.removeItem(STORAGE_KEYS[context].refresh);
    } catch (e) {
      console.error('Error clearing session:', e);
    }
  },

  getGuestToken(): string {
    try {
      let token = localStorage.getItem(STORAGE_KEYS.guestToken);
      if (!token) {
        token = 'guest_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
        localStorage.setItem(STORAGE_KEYS.guestToken, token);
      }
      return token;
    } catch {
      return 'guest_fallback_token';
    }
  },

  setGuestToken(token: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.guestToken, token);
    } catch (e) {
      console.error('Error saving guest token:', e);
    }
  },
};
