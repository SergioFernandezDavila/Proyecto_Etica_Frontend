import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authService } from '@/modules/auth/services';
import { parseJwt, apiClient } from '@/api';

export interface UserClaims {
  sub?: string;
  userId?: string;
  id?: string;
  email?: string;
  name?: string;
  fullName?: string;
  role?: string;
  roles?: string[];
  userType?: string;
  [key: string]: unknown;
}

export interface LoginPayload {
  email: string;
  password: string;
  recaptchaToken: string;
}

export interface ChangePasswordPayload {
  email: string;
  currentPassword: string;
  newPassword: string;
}

export type ScopeType = 'NONE' | 'OWN' | 'ASSIGNED' | 'MATCHED' | 'ANY';

export const SCOPE_ORDER: Record<ScopeType, number> = {
  NONE: 0,
  OWN: 1,
  ASSIGNED: 2,
  MATCHED: 3,
  ANY: 4,
};

export interface PermissionEntry {
  resource: string;
  action: string;
  scope?: ScopeType | string;
  accessType?: string;
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeScope(scope?: string): ScopeType {
  const normalized = scope?.trim().toUpperCase();
  if (
    normalized === 'NONE' ||
    normalized === 'OWN' ||
    normalized === 'ASSIGNED' ||
    normalized === 'MATCHED' ||
    normalized === 'ANY'
  ) {
    return normalized;
  }
  return 'NONE';
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('access_token'));
  const user = ref<UserClaims | null>(null);
  const loading = ref(false);
  const error = ref('');

  const permissions = ref<PermissionEntry[]>([]);
  const permissionsLoaded = ref(false);
  let inFlightPermissionsPromise: Promise<void> | null = null;
  let permissionsRequestId = 0;

  if (token.value) {
    user.value = parseJwt(token.value) as UserClaims;
    void loadPermissions();
  }

  const isAuthenticated = computed(() => !!token.value);

  const userRole = computed(() => user.value?.role || null);

  const mustChangePassword = computed(
    () => localStorage.getItem('must_change_password') === 'true'
  );

  async function loadPermissions(force = false): Promise<void> {
    if (!token.value) {
      permissions.value = [];
      permissionsLoaded.value = false;
      return;
    }

    if (!force && permissionsLoaded.value) {
      return;
    }

    if (!force && inFlightPermissionsPromise) {
      return inFlightPermissionsPromise;
    }

    const requestId = ++permissionsRequestId;
    inFlightPermissionsPromise = (async () => {
      try {
        const res = await apiClient.get<{ data?: PermissionEntry[] }>('/roles/me/permissions');
        if (requestId !== permissionsRequestId) {
          return;
        }
        const data = res.data?.data;
        permissions.value = Array.isArray(data) ? data : [];
        permissionsLoaded.value = true;
      } catch (err) {
        if (requestId !== permissionsRequestId) {
          return;
        }
        console.error('Error loading permissions:', err);
        permissions.value = [];
        permissionsLoaded.value = true;
      } finally {
        if (requestId === permissionsRequestId) {
          inFlightPermissionsPromise = null;
        }
      }
    })();

    return inFlightPermissionsPromise;
  }

  function getScope(resource: string, action: string): ScopeType {
    if (!permissionsLoaded.value) {
      return 'NONE';
    }
    const targetResource = normalizeToken(resource);
    const targetAction = normalizeToken(action);
    if (!targetResource || !targetAction) {
      return 'NONE';
    }

    let bestScope: ScopeType = 'NONE';
    for (const entry of permissions.value) {
      if (
        normalizeToken(entry.resource) === targetResource &&
        normalizeToken(entry.action) === targetAction
      ) {
        const entryScope = normalizeScope(entry.scope);
        if (SCOPE_ORDER[entryScope] > SCOPE_ORDER[bestScope]) {
          bestScope = entryScope;
        }
      }
    }
    return bestScope;
  }

  function can(resource: string, action: string): boolean {
    return getScope(resource, action) !== 'NONE';
  }
  async function login(payload: LoginPayload) {
    loading.value = true;
    error.value = '';
    try {
      const res = await authService.login(payload);
      if (res.requiresTwoFactor) {
        return res;
      }
      if (res.mustChangePassword && !res.accessToken) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        token.value = null;
        user.value = null;
        permissionsRequestId++;
        inFlightPermissionsPromise = null;
        permissions.value = [];
        permissionsLoaded.value = false;
        localStorage.setItem('must_change_password', 'true');
        return res;
      }
      localStorage.setItem('access_token', res.accessToken);
      localStorage.setItem('refresh_token', res.refreshToken);
      token.value = res.accessToken;
      user.value = parseJwt(res.accessToken) as UserClaims;
      await loadPermissions(true);

      if (res.mustChangePassword) {
        localStorage.setItem('must_change_password', 'true');
      } else {
        localStorage.removeItem('must_change_password');
      }
      return res;
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      error.value = errorObj.response?.data?.message || errorObj.message || 'Error occurred';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function verifyTwoFactorLogin(payload: { preAuthToken: string; code: string }) {
    loading.value = true;
    error.value = '';
    try {
      const res = await authService.verifyTwoFactorLogin(payload);
      if (res.mustChangePassword && !res.accessToken) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        token.value = null;
        user.value = null;
        permissionsRequestId++;
        inFlightPermissionsPromise = null;
        permissions.value = [];
        permissionsLoaded.value = false;
        localStorage.setItem('must_change_password', 'true');
        return res;
      }
      localStorage.setItem('access_token', res.accessToken);
      localStorage.setItem('refresh_token', res.refreshToken);
      token.value = res.accessToken;
      user.value = parseJwt(res.accessToken) as UserClaims;
      await loadPermissions(true);

      if (res.mustChangePassword) {
        localStorage.setItem('must_change_password', 'true');
      } else {
        localStorage.removeItem('must_change_password');
      }
      return res;
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      error.value = errorObj.response?.data?.message || errorObj.message || 'Error occurred';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    await authService.logout();
    token.value = null;
    user.value = null;
    permissionsRequestId++;
    inFlightPermissionsPromise = null;
    permissions.value = [];
    permissionsLoaded.value = false;
    localStorage.removeItem('must_change_password');
  }

  async function changePassword(payload: ChangePasswordPayload) {
    loading.value = true;
    error.value = '';
    try {
      await authService.changePassword(payload);
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      error.value = errorObj.response?.data?.message || errorObj.message || 'Error occurred';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function resendTemporaryPassword(email: string) {
    await authService.resendTemporaryPassword(email);
  }

  function clearError() {
    error.value = '';
  }

  return {
    token,
    user,
    loading,
    error,
    isAuthenticated,
    userRole,
    mustChangePassword,
    login,
    verifyTwoFactorLogin,
    logout,
    changePassword,
    resendTemporaryPassword,
    clearError,
    permissions,
    permissionsLoaded,
    can,
    getScope,
    loadPermissions,
  };
});
