<template>
  <div class="app-card overflow-hidden">
    <div
      class="p-4 flex flex-col md:flex-row md:items-center md:justify-between space-y-3 md:space-y-0 md:space-x-4"
    >
      <div class="flex-1 flex items-center space-x-2">
        <h2 class="text-xl font-bold text-primary">
          {{ t('users.directory') }}
        </h2>
        <span
          class="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-blue-900 dark:text-blue-300"
        >
          {{ totalUsers || users.length }} {{ t('users.total') }}
        </span>
      </div>
      <div v-if="authStore.can('users', 'create')" class="flex-shrink-0">
        <fwb-button @click="$emit('create')" gradient="blue">
          <div class="flex items-center">
            <IconLucidePlus class="w-4 h-4 mr-2" />
            {{ t('users.addNew') }}
          </div>
        </fwb-button>
      </div>
    </div>

    <fwb-table hoverable>
      <fwb-table-head>
        <fwb-table-head-cell>{{ t('users.table.name') }}</fwb-table-head-cell>
        <fwb-table-head-cell>{{ t('users.table.email') }}</fwb-table-head-cell>
        <fwb-table-head-cell>{{ t('users.table.role') }}</fwb-table-head-cell>
        <fwb-table-head-cell>{{ t('users.table.status') }}</fwb-table-head-cell>
        <fwb-table-head-cell>
          <span class="sr-only">{{ t('users.table.actions') }}</span>
        </fwb-table-head-cell>
      </fwb-table-head>
      <fwb-table-body>
        <fwb-table-row v-for="u in users" :key="u.id" class="group">
          <fwb-table-cell
            class="font-medium text-primary"
            :class="{ 'opacity-60': u.status === 'INACTIVE' }"
          >
            {{ u.fullName || u.name }}
          </fwb-table-cell>
          <fwb-table-cell :class="{ 'opacity-60': u.status === 'INACTIVE' }">
            {{ u.email }}
          </fwb-table-cell>
          <fwb-table-cell :class="{ 'opacity-60': u.status === 'INACTIVE' }">
            <div class="flex flex-wrap gap-1.5 items-center">
              <span
                v-for="r in resolveUserRoles(u)"
                :key="r.id"
                class="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full transition-colors"
                :class="[
                  !r.active
                    ? 'bg-gray-200 text-gray-500 line-through dark:bg-gray-700 dark:text-gray-400'
                    : r.isCustom
                      ? 'bg-purple-100 text-purple-800 border border-purple-300 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-700'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                ]"
                :title="!r.active ? 'Rol Inactivo en el sistema' : r.isCustom ? 'Rol Personalizado (CUSTOM)' : 'Rol Base del Sistema (SYSTEM)'"
              >
                <span
                  v-if="r.isCustom && r.active"
                  class="w-1.5 h-1.5 rounded-full bg-purple-500 mr-1 shrink-0"
                ></span>
                {{ r.name }}
                <span v-if="!r.active" class="ml-1 text-[10px] font-normal opacity-75">(inactivo)</span>
              </span>
            </div>
          </fwb-table-cell>
          <fwb-table-cell :class="{ 'opacity-60': u.status === 'INACTIVE' }">
            <span
              :class="[
                'px-2 py-1 text-xs font-semibold rounded-full',
                u.status === 'ACTIVE'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                  : u.status === 'INACTIVE'
                    ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
                    : u.status === 'DELETED'
                      ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                      : u.status === 'LOCKED'
                        ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                        : 'bg-yellow-100 text-yellow-700',
              ]"
            >
              {{ statusLabel(u.status) }}
            </span>
          </fwb-table-cell>
          <fwb-table-cell class="text-right">
            <div class="flex justify-end space-x-1">
              <button
                @click="$emit('viewDetails', u)"
                class="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                :title="t('users.tooltips.viewDetails')"
              >
                <IconLucideEye class="w-5 h-5" />
              </button>

              <button
                v-if="u.status !== 'DELETED' && authStore.can('users', 'update')"
                :disabled="u.id === currentAuthUserId"
                @click="$emit('assignRoles', u)"
                class="p-2 transition-colors"
                :class="
                  u.id === currentAuthUserId
                    ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                    : 'text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer'
                "
                :title="
                  u.id === currentAuthUserId
                    ? 'No puedes auto-modificar tus propios roles'
                    : 'Gestionar Roles de Usuario'
                "
              >
                <IconLucideShield class="w-5 h-5" />
              </button>

              <button
                v-if="u.status !== 'DELETED' && authStore.can('users', 'update')"
                @click="$emit('adminResetPassword', u)"
                class="p-2 text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                title="Restablecer Contraseña Administrativamente"
              >
                <IconLucideKey class="w-5 h-5" />
              </button>

              <button
                v-if="u.status !== 'DELETED' && authStore.can('users', 'update')"
                @click="$emit('resend', u)"
                class="p-2 text-gray-500 hover:text-green-600 dark:hover:text-green-400 transition-colors cursor-pointer"
                :title="t('users.tooltips.resendPassword')"
              >
                <IconLucideMail class="w-5 h-5" />
              </button>

              <button
                v-if="
                  u.status !== 'INACTIVE' &&
                  u.status !== 'DELETED' &&
                  authStore.can('users', 'update')
                "
                @click="$emit('edit', u)"
                class="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                :title="t('users.tooltips.editUser')"
              >
                <IconLucidePencil class="w-5 h-5" />
              </button>

              <button
                v-if="u.status === 'LOCKED' && authStore.can('users', 'update')"
                @click="$emit('unblock', u)"
                class="p-2 text-gray-500 hover:text-green-600 dark:hover:text-green-400 transition-colors cursor-pointer"
                title="Desbloquear Usuario"
              >
                <IconLucideUnlock class="w-5 h-5" />
              </button>

              <button
                v-if="u.status === 'ACTIVE' && authStore.can('users', 'update')"
                @click="$emit('block', u)"
                class="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                title="Bloquear Usuario"
              >
                <IconLucideLock class="w-5 h-5" />
              </button>

              <button
                v-if="u.status === 'INACTIVE' && authStore.can('users', 'delete')"
                @click="$emit('reactivate', u)"
                class="p-2 text-gray-500 hover:text-green-600 dark:hover:text-green-400 transition-colors cursor-pointer"
                :title="t('users.tooltips.reactivateUser')"
              >
                <IconLucideRefreshCw class="w-5 h-5" />
              </button>

              <button
                v-if="
                  u.status !== 'INACTIVE' &&
                  u.status !== 'DELETED' &&
                  authStore.can('users', 'delete')
                "
                @click="$emit('delete', u)"
                class="p-2 text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                :title="t('users.tooltips.deactivateUser')"
              >
                <IconLucideBan class="w-5 h-5" />
              </button>
            </div>
          </fwb-table-cell>
        </fwb-table-row>
      </fwb-table-body>
    </fwb-table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  FwbButton,
  FwbTable,
  FwbTableHead,
  FwbTableHeadCell,
  FwbTableBody,
  FwbTableRow,
  FwbTableCell,
} from 'flowbite-vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '@/modules/auth';
import { normalizeUserRoleIds } from '@/composables/useUsers';

import IconLucidePlus from '~icons/lucide/plus';
import IconLucideEye from '~icons/lucide/eye';
import IconLucideMail from '~icons/lucide/mail';
import IconLucidePencil from '~icons/lucide/pencil';
import IconLucideRefreshCw from '~icons/lucide/refresh-cw';
import IconLucideBan from '~icons/lucide/ban';
import IconLucideKey from '~icons/lucide/key';
import IconLucideLock from '~icons/lucide/lock';
import IconLucideUnlock from '~icons/lucide/unlock';
import IconLucideShield from '~icons/lucide/shield';

const { t } = useI18n();
const authStore = useAuthStore();
const currentAuthUserId = computed(
  () => authStore.user?.sub || authStore.user?.userId || authStore.user?.id
);

interface UserRecord {
  id: string;
  fullName?: string;
  name?: string;
  email: string;
  phone?: string;
  taxId?: string;
  userType?: string;
  primaryRoleIds?: string[];
  roleIds?: string[];
  roles?: string[];
  status: string;
}

interface RoleRecord {
  id: string;
  _id?: string;
  name: string;
  code?: string;
  type?: 'SYSTEM' | 'CUSTOM';
  active?: boolean;
}

const props = defineProps<{
  users: UserRecord[];
  roles: RoleRecord[];
  totalUsers?: number;
}>();

const resolveUserRoles = (user: UserRecord) => {
  const roleIds = normalizeUserRoleIds(user, props.roles);
  if (roleIds.length === 0) {
    return [
      {
        id: 'none',
        name: t('users.roles.user') || 'Usuario',
        isCustom: false,
        active: true,
      },
    ];
  }
  return roleIds.map((roleId) => {
    const role = props.roles.find(
      (r) => r.id === roleId || r._id === roleId || r.code === roleId
    );
    if (!role) {
      return { id: roleId, name: roleId, isCustom: false, active: true };
    }
    return {
      id: role.id || roleId,
      name: role.name || role.code || roleId,
      code: role.code,
      isCustom: role.type === 'CUSTOM',
      active: role.active !== false,
    };
  });
};

const statusLabel = (status: string) => {
  switch (status) {
    case 'ACTIVE':
      return t('users.status.active');
    case 'INACTIVE':
      return t('users.status.inactive');
    case 'DELETED':
      return t('users.status.deactivated');
    case 'LOCKED':
      return t('users.status.blocked');
    case 'TERMINATED':
      return t('users.status.terminated');
    default:
      return status || '—';
  }
};

defineEmits<{
  create: [];
  edit: [user: UserRecord];
  delete: [user: UserRecord];
  resend: [user: UserRecord];
  reactivate: [user: UserRecord];
  viewDetails: [user: UserRecord];
  block: [user: UserRecord];
  unblock: [user: UserRecord];
  adminResetPassword: [user: UserRecord];
  assignRoles: [user: UserRecord];
}>();
</script>
