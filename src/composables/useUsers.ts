import { ref } from 'vue';
import { userService } from '@/services/userService';
import { personService } from '@/services/personService';
import { useAuthStore } from '@/modules/auth';
import type { User } from '@/types/user';

interface EnrichedUser extends User {
  profileInternalId?: string;
  [key: string]: unknown;
}

export interface Role {
  id: string;
  _id?: string;
  name: string;
  code?: string;
  type?: 'SYSTEM' | 'CUSTOM';
  active?: boolean;
  description?: string;
  [key: string]: unknown;
}

export interface UserRoleSource {
  primaryRoleIds?: string[];
  roleIds?: string[];
  roles?: string[];
}

export function normalizeUserRoleIds(
  user: UserRoleSource | null | undefined,
  availableRoles: Pick<Role, 'id' | '_id' | 'code'>[] = []
): string[] {
  if (!user) return [];
  const rawRoles = user.primaryRoleIds?.length
    ? user.primaryRoleIds
    : user.roleIds?.length
      ? user.roleIds
      : user.roles || [];

  const normalized = rawRoles
    .filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    .map((entry) => {
      const token = entry.trim();
      const upperCode = token.toUpperCase().replace(/^ROLE_/, '');
      const matched = availableRoles.find(
        (role) =>
          role.id === token ||
          role._id === token ||
          (role.code && role.code.trim().toUpperCase() === upperCode)
      );
      return matched ? matched.id : token;
    });

  return Array.from(new Set(normalized));
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

const toOptionalStringArray = (value: unknown): string[] | undefined =>
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string')
    : undefined;

/**
 * Resolves the role IDs currently assigned to a user (from `primaryRoleIds`, `roleIds` or
 * `roles`) against the available roles, matching by `id`, `_id` or `code` (e.g. `'AGENT'` →
 * `'rol_agent'`). When the roles list is loaded, unknown/inactive roles are dropped so they are
 * never re-sent as part of a role reassignment.
 */
export function resolveInitialRoleIds(
  initialData: Record<string, unknown> | null | undefined,
  rolesList: Pick<Role, 'id' | '_id' | 'code'>[]
): string[] {
  if (!initialData) return [];
  const source: UserRoleSource = {
    primaryRoleIds: toOptionalStringArray(initialData.primaryRoleIds),
    roleIds: toOptionalStringArray(initialData.roleIds),
    roles: toOptionalStringArray(initialData.roles),
  };
  const normalized = normalizeUserRoleIds(source, rolesList);
  if (rolesList.length === 0) return normalized;
  const knownIds = new Set(rolesList.map((role) => role.id));
  return normalized.filter((roleId) => knownIds.has(roleId));
}

/** Order-insensitive comparison of two role ID selections. */
export function haveSameRoleIds(a: readonly string[], b: readonly string[]): boolean {
  const setA = new Set(a);
  const setB = new Set(b);
  return setA.size === setB.size && [...setA].every((roleId) => setB.has(roleId));
}

export function useUsers() {
  const users = ref<EnrichedUser[]>([]);
  const roles = ref<Role[]>([]);
  const loading = ref(false);
  const currentPage = ref(0);
  const pageSize = ref(10);
  const totalPages = ref(0);
  const totalUsers = ref(0);
  const statusFilter = ref<string | undefined>(undefined);

  const load = async (query?: string) => {
    loading.value = true;
    try {
      const response = await userService.getUsers(
        currentPage.value,
        pageSize.value,
        statusFilter.value === 'ALL' ? undefined : statusFilter.value,
        query
      );
      // response is ApiResponse<User[]>
      users.value = (response.data || []) as EnrichedUser[];
      const meta = response.meta;

      totalUsers.value = meta?.total || 0;
      totalPages.value = Math.ceil(totalUsers.value / pageSize.value);

      const authStore = useAuthStore();
      if (
        authStore.can('roles', 'read') ||
        authStore.can('users', 'create') ||
        authStore.can('users', 'update')
      ) {
        try {
          const rolesRes = await userService.getRoles();
          roles.value = rolesRes.data || [];
        } catch {
          roles.value = [];
        }
      } else {
        roles.value = [];
      }
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      loading.value = false;
    }
  };

  const fetchUserProfile = async (
    authUserId: string
  ): Promise<Record<string, unknown> | null> => {
    try {
      const profile = await personService.getPersonByAuthUserId(authUserId);
      return profile;
    } catch (error) {
      console.error(`Error loading profile for ${authUserId}:`, error);
      return null;
    }
  };

  const create = async (payload: Record<string, unknown>) => {
    try {
      const newUser = await userService.createUser(payload);
      await load();
      return newUser;
    } catch (error) {
      console.error('Error en creación:', error);
      throw error;
    }
  };

  const update = async (id: string, payload: Record<string, unknown>) => {
    try {
      await userService.updateUser(id, payload);

      // Sincronizar preferencias si es un cliente buscador
      const hasPrefs =
        payload.preferredZones ||
        payload.minRooms !== undefined ||
        payload.maxRooms !== undefined ||
        payload.budget ||
        payload.preferredPropertyType;

      if (hasPrefs) {
        const profile = await personService.getPersonByAuthUserId(id);
        if (profile?.id && profile.personType === 'INTERESTED_CLIENT') {
          const prefsPayload = {
            preferredZones:
              payload.preferredZones || profile.preferredZones || [],
            minRooms:
              payload.minRooms !== undefined
                ? payload.minRooms
                : profile.minRooms,
            maxRooms:
              payload.maxRooms !== undefined
                ? payload.maxRooms
                : profile.maxRooms,
            maxPrice: Number(payload.budget || profile.budget || 0),
            preferredPropertyType:
              payload.preferredPropertyType || profile.preferredPropertyType,
          };
          await personService.savePreferences(
            profile.id as string,
            prefsPayload
          );
        }
      }

      await load();
    } catch (error) {
      console.error('Error en actualización:', error);
      throw error;
    }
  };

  const deactivate = async (id: string) => {
    try {
      await userService.deactivateUser(id);
      const idx = users.value.findIndex((u) => u.id === id);
      if (idx !== -1) {
        users.value[idx] = { ...users.value[idx], status: 'INACTIVE' };
      }
    } catch (error) {
      console.error('Error deactivating user:', error);
      throw error;
    }
  };

  const reactivate = async (id: string) => {
    try {
      await userService.reactivateUser(id);
      await load();
    } catch (error) {
      console.error('Error reactivating user:', error);
      throw error;
    }
  };

  const resendPassword = async (email: string) => {
    try {
      await userService.resendTemporaryPassword(email);
    } catch (error) {
      console.error('Error reenviando contraseña:', error);
      throw error;
    }
  };

  const remove = async (id: string) => {
    try {
      await userService.deleteUser(id);
      users.value = users.value.filter((u) => u.id !== id);
    } catch (error) {
      console.error('Error deleting:', error);
      throw error;
    }
  };

  const block = async (id: string, reason?: string) => {
    try {
      await userService.blockUser(id, reason);
      await load();
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  };

  const unblock = async (id: string) => {
    try {
      await userService.unblockUser(id);
      await load();
    } catch (error) {
      console.error('Error unblocking user:', error);
      throw error;
    }
  };

  const assignRoles = async (userId: string, roleIds: string[]) => {
    try {
      await userService.assignUserRoles(userId, roleIds);
      await load();
    } catch (error) {
      console.error('Error assigning roles:', error);
      throw error;
    }
  };

  const adminResetPassword = async (id: string) => {
    try {
      await userService.adminResetPassword(id);
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  };

  return {
    users,
    roles,
    loading,
    currentPage,
    pageSize,
    totalPages,
    totalUsers,
    statusFilter,
    load,
    create,
    remove,
    deactivate,
    reactivate,
    resendPassword,
    block,
    unblock,
    adminResetPassword,
    assignRoles,
    update,
    fetchUserProfile,
  };
}
