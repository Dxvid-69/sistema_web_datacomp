import { publicClient } from '@/shared/api';
import { components } from '@/shared/api/generated/schema';

export type LoginRequest = components['schemas']['LoginRequestDto'];
export type RegisterRequest = components['schemas']['RegisterCustomerRequestDto'];
export type AuthResponse = components['schemas']['AuthResponseDto'];

export interface GoogleLoginRequest {
  credential?: string;
  accessToken?: string;
}

export interface GoogleAuthConfigResponse {
  enabled: boolean;
  clientId: string | null;
}

export const authApi = {
  async loginCustomer(data: LoginRequest): Promise<AuthResponse> {
    const res = await publicClient.post<AuthResponse>('/auth/login', data);
    return res.data;
  },

  async loginAdmin(data: LoginRequest): Promise<AuthResponse> {
    const res = await publicClient.post<AuthResponse>('/auth/admin/login', data);
    return res.data;
  },

  async registerCustomer(data: RegisterRequest): Promise<AuthResponse> {
    const res = await publicClient.post<AuthResponse>('/auth/register', data);
    return res.data;
  },

  async getGoogleConfig(): Promise<GoogleAuthConfigResponse> {
    const res = await publicClient.get<GoogleAuthConfigResponse>('/auth/google/config');
    return res.data;
  },

  async googleLogin(data: GoogleLoginRequest): Promise<AuthResponse> {
    const res = await publicClient.post<AuthResponse>('/auth/google', data);
    return res.data;
  },

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string; expiresIn: string }> {
    const res = await publicClient.post('/auth/refresh', { refreshToken });
    return res.data;
  },

  async forgotPassword(email: string): Promise<{ ok: boolean; message: string }> {
    const res = await publicClient.post('/auth/forgot-password', { email });
    return res.data;
  },

  async verifyResetCode(data: { email: string; code: string }): Promise<{ ok: boolean; message: string }> {
    const res = await publicClient.post('/auth/verify-reset-code', data);
    return res.data;
  },

  async resetPassword(data: { email: string; code: string; newPassword: string }): Promise<{ ok: boolean; message: string }> {
    const res = await publicClient.post('/auth/reset-password', data);
    return res.data;
  },
};
