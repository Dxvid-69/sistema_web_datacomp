import { describe, it, expect, beforeEach } from 'vitest';
import { tokenStorage } from './token-storage';

class LocalStorageMock {
  private store: Record<string, string> = {};

  clear() {
    this.store = {};
  }

  getItem(key: string) {
    return this.store[key] || null;
  }

  setItem(key: string, value: string) {
    this.store[key] = String(value);
  }

  removeItem(key: string) {
    delete this.store[key];
  }
}

describe('tokenStorage', () => {
  beforeEach(() => {
    // @ts-expect-error mock global localStorage
    globalThis.localStorage = new LocalStorageMock();
    tokenStorage.clearSession('customer');
    tokenStorage.clearSession('admin');
  });

  it('stores and retrieves customer tokens', () => {
    tokenStorage.setSession('customer', 'access-123', 'refresh-456');
    expect(tokenStorage.getAccessToken('customer')).toBe('access-123');
    expect(tokenStorage.getRefreshToken('customer')).toBe('refresh-456');

    tokenStorage.clearSession('customer');
    expect(tokenStorage.getAccessToken('customer')).toBeNull();
    expect(tokenStorage.getRefreshToken('customer')).toBeNull();
  });

  it('stores and retrieves admin tokens independently', () => {
    tokenStorage.setSession('admin', 'admin-acc', 'admin-ref');
    expect(tokenStorage.getAccessToken('admin')).toBe('admin-acc');
    expect(tokenStorage.getAccessToken('customer')).toBeNull();

    tokenStorage.clearSession('admin');
    expect(tokenStorage.getAccessToken('admin')).toBeNull();
  });

  it('manages guest token generation and retrieval', () => {
    const guestToken = tokenStorage.getGuestToken();
    expect(guestToken).toBeDefined();
    expect(guestToken.length).toBeGreaterThan(5);

    const sameToken = tokenStorage.getGuestToken();
    expect(sameToken).toBe(guestToken);
  });
});
