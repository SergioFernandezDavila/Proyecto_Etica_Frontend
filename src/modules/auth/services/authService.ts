import { apiClient as api } from '@/api';
import type { LoginPayload } from '@/types/user';

export interface PasswordStatusResponse {
  mustChangePassword: boolean;
  passwordChangedAt: string | null;
  passwordExpiresAt: string | null;
  passwordAgeDays: number;
  daysUntilExpiration: number;
  expiringSoon: boolean;
  expired: boolean;
}

/**
 * Payload for public self-registration (POST /auth/register).
 * `birthDate` uses ISO format (YYYY-MM-DD); `recaptchaToken` is the reCAPTCHA v2
 * token verified server-side by identity-service.
 */
export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  birthDate: string;
  recaptchaToken: string;
}

export const authService = {
  async login(payload: LoginPayload) {
    const response = await api.post('/auth/login', payload);
    return response.data.data;
  },

  async register(payload: RegisterPayload) {
    const response = await api.post('/auth/register', payload);
    return response.data.data;
  },

  async verifyMfa(payload: { email: string; mfaCode: string }) {
    const response = await api.post('/auth/verify-mfa', payload);
    return response.data.data;
  },

  async changePassword(payload: { email: string; currentPassword: string; newPassword: string }) {
    const response = await api.post('/auth/change-password', payload);
    return response.data.data;
  },

  async refreshToken(refreshToken: string) {
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data.data;
  },

  async resendTemporaryPassword(email: string) {
    const response = await api.post('/auth/resend-temp-password', { email });
    return response.data.data;
  },

  async logout() {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken }).catch(() => {});
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },

  async verifyTwoFactorLogin(payload: { preAuthToken: string; code: string }) {
    const response = await api.post('/auth/2fa/verify-login', payload);
    return response.data.data;
  },

  async setupTwoFactor() {
    const response = await api.post('/auth/2fa/setup');
    return response.data.data;
  },

  async confirmTwoFactor(code: string) {
    const response = await api.post('/auth/2fa/confirm', { code });
    return response.data.data;
  },

  async disableTwoFactor(code: string) {
    const response = await api.post('/auth/2fa/disable', { code });
    return response.data.data;
  },

  async getPasswordStatus(): Promise<PasswordStatusResponse> {
    const response = await api.get('/auth/password-status');
    return response.data.data;
  },
};

export { authService as default };
