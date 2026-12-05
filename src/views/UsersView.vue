<template>
  <div class="app-page p-6 space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold dark:text-white">
        {{ t('users.view.title') }}
      </h1>
      <router-link
        v-if="authStore.can('roles', 'read')"
        to="/dashboard/admin/matrix"
        class="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
      >
        <IconLucideKey class="w-4 h-4" />
        Matriz de Roles y Permisos
      </router-link>
    </div>

    <div class="app-card p-4">
      <div class="flex flex-col md:flex-row gap-4">
        <div class="flex-1">
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <IconLucideSearch class="w-5 h-5 text-secondary" />
            </div>
            <input
              v-model="searchQuery"
              type="text"
              class="block w-full p-2.5 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              :placeholder="t('users.view.searchPlaceholder')"
              @input="handleSearch"
            />
          </div>
          <p
            v-if="searchQuery && filteredUsers.length === 0 && users.length > 0"
            class="mt-2 text-sm text-yellow-600 dark:text-yellow-400"
          >
            ⚠️ {{ t('users.view.noResults', { ci: searchQuery }) }}
          </p>
          <p
            v-if="searchQuery && filteredUsers.length > 0"
            class="mt-2 text-sm text-green-600 dark:text-green-400"
          >
            ✓
            {{
              t('users.view.resultsCount', {
                n: filteredUsers.length,
                ci: searchQuery,
              })
            }}
          </p>
        </div>
        <div class="flex gap-2">
          <fwb-button v-if="searchQuery" @click="clearSearch" color="alternative" size="sm">
            {{ t('users.view.clearSearch') }}
          </fwb-button>
          <div class="flex items-center space-x-2">
            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
              {{ t('users.view.showLabel') }}
            </label>
            <fwb-button
              :color="statusFilter === 'ALL' ? 'blue' : 'alternative'"
              size="sm"
              @click="statusFilter = 'ALL'"
            >
              {{ t('users.view.filterAll') }}
            </fwb-button>
            <fwb-button
              :color="statusFilter === 'ACTIVE' ? 'blue' : 'alternative'"
              size="sm"
              @click="statusFilter = 'ACTIVE'"
            >
              {{ t('users.view.filterActive') }}
            </fwb-button>
            <fwb-button
              :color="statusFilter === 'INACTIVE' ? 'blue' : 'alternative'"
              size="sm"
              @click="statusFilter = 'INACTIVE'"
            >
              {{ t('users.view.filterInactive') }}
            </fwb-button>
          </div>
        </div>
      </div>
    </div>

    <users-table
      :users="filteredUsers"
      :roles="roles"
      :total-users="filteredUsers.length"
      @create="openCreateModal"
      @edit="openEditModal"
      @delete="handleDeactivate"
      @resend="handleResend"
      @reactivate="handleReactivate"
      @block="handleBlock"
      @unblock="handleUnblock"
      @adminResetPassword="handleAdminResetPassword"
      @viewDetails="openDetailsModal"
      @assignRoles="openAssignRolesModal"
    />

    <Pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :total-pages="totalPages"
      :total="totalUsers"
      @change="load"
    />

    <fwb-modal v-if="showModal" @close="closeModal">
      <template #header>
        <div class="text-lg font-semibold">
          {{ isEditing ? t('users.view.editTitle') : t('users.view.createTitle') }}
        </div>
      </template>
      <template #body>
        <user-form
          :key="formKey"
          :initial-data="editingUser || undefined"
          :is-editing="isEditing"
          :available-roles="roles"
          @submit="handleSubmit"
          @cancel="closeModal"
        />
      </template>
    </fwb-modal>

    <fwb-modal v-if="showDetailsModal" @close="closeDetailsModal">
      <template #header>
        <div class="text-lg font-semibold">
          {{ t('users.view.detailsTitle') }}
          {{ selectedUser?.fullName || selectedUser?.email }}
        </div>
      </template>
      <template #body>
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ t('users.view.ownerInfo') }}
              </label>
              <p class="mt-1 text-sm text-primary">
                {{ selectedUser?.fullName || t('common.notAvailable') }}
              </p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ t('users.table.email') }}
              </label>
              <p class="mt-1 text-sm text-primary">
                {{ selectedUser?.email || t('common.notAvailable') }}
              </p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ t('users.table.phone') }}
              </label>
              <p class="mt-1 text-sm text-primary">
                {{ selectedUser?.phone || t('common.notAvailable') }}
              </p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ t('users.table.ciNit') }}
              </label>
              <p class="mt-1 text-sm text-primary">
                {{ selectedUser?.taxId || t('common.notAvailable') }}
              </p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ t('users.table.role') }}
              </label>
              <p class="mt-1 text-sm text-primary">
                {{ selectedUser?.userType || t('common.notAvailable') }}
              </p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ t('users.table.status') }}
              </label>
              <p class="mt-1 text-sm text-primary">
                {{ selectedUser?.status || t('common.notAvailable') }}
              </p>
            </div>
          </div>

          <div v-if="selectedUser?.userType === 'OWNER'" class="border-t pt-4">
            <h3 class="text-md font-semibold mb-2">
              {{ t('users.view.ownerInfo') }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {{ t('users.view.address') }}
                </label>
                <p class="mt-1 text-sm text-primary">
                  {{ selectedUser?.address || t('common.notAvailable') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {{ t('users.view.properties') }}
                </label>
                <p class="mt-1 text-sm text-primary">
                  {{
                    t('users.view.propertiesCount', {
                      n: selectedUser?.propertyIds?.length || 0,
                    })
                  }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="selectedUser?.userType === 'INTERESTED_CLIENT'" class="border-t pt-4">
            <h3 class="text-md font-semibold mb-2">
              {{ t('users.view.clientPrefs') }}
            </h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {{ t('users.view.budget') }}
                </label>
                <p class="mt-1 text-sm text-primary">
                  {{ selectedUser?.budget ? `$${selectedUser.budget}` : t('common.notAvailable') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {{ t('users.view.preferredZone') }}
                </label>
                <p class="mt-1 text-sm text-primary">
                  {{ selectedUser?.preferredZone || t('common.notAvailable') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {{ t('users.view.preferredPropertyType') }}
                </label>
                <p class="mt-1 text-sm text-primary">
                  {{ selectedUser?.preferredPropertyType || t('common.notAvailable') }}
                </p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {{ t('users.view.rooms') }}
                </label>
                <p class="mt-1 text-sm text-primary">
                  {{ selectedUser?.preferredRooms || t('common.notAvailable') }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="selectedUser?.status === 'INACTIVE'" class="border-t pt-4 flex justify-end">
            <fwb-button @click="handleRemove(selectedUser)" color="red">
              <div class="flex items-center">
                <IconLucideTrash class="w-4 h-4 mr-2" />
                {{ t('users.view.deactivate') }}
              </div>
            </fwb-button>
          </div>
        </div>
      </template>
    </fwb-modal>

    <fwb-alert
      v-if="toast.visible"
      :type="toAlertType(toast.type)"
      class="fixed bottom-4 right-4 z-50 max-w-md"
    >
      {{ toast.message }}
    </fwb-alert>

    <fwb-modal v-if="showDeactivateModal" @close="cancelDeactivate">
      <template #header>
        <div class="text-lg font-semibold">
          {{ t('users.view.deactivateModalTitle') }}
        </div>
      </template>
      <template #body>
        <p class="text-sm text-gray-700 dark:text-gray-300">
          {{
            t('users.view.deactivateModalText', {
              name: userToDeactivate?.fullName || userToDeactivate?.email || '',
            })
          }}
        </p>
        <div class="flex justify-end gap-2 mt-4">
          <fwb-button @click="cancelDeactivate" color="alternative">
            {{ t('common.cancel') }}
          </fwb-button>
          <fwb-button @click="confirmDeactivate" color="yellow">
            {{ t('users.view.yesDeactivate') }}
          </fwb-button>
        </div>
      </template>
    </fwb-modal>

    <fwb-modal v-if="showRemoveModal" @close="cancelRemove">
      <template #header>
        <div class="text-lg font-semibold">
          {{ t('users.view.removeModalTitle') }}
        </div>
      </template>
      <template #body>
        <p class="text-sm text-gray-700 dark:text-gray-300">
          {{
            t('users.view.removeModalText', {
              name: userToRemove?.fullName || userToRemove?.email || '',
            })
          }}
        </p>
        <div class="flex justify-end gap-2 mt-4">
          <fwb-button @click="cancelRemove" color="alternative">
            {{ t('common.cancel') }}
          </fwb-button>
          <fwb-button @click="confirmRemove" color="red">
            {{ t('users.view.yesRemove') }}
          </fwb-button>
        </div>
      </template>
    </fwb-modal>

    <!-- Modal Bloquear Usuario -->
    <fwb-modal v-if="showBlockModal" @close="cancelBlock">
      <template #header>
        <div class="text-lg font-bold text-red-600 dark:text-red-400">Bloquear Usuario</div>
      </template>
      <template #body>
        <div class="space-y-4">
          <p class="text-sm text-gray-700 dark:text-gray-300">
            ¿Está seguro de que desea bloquear el acceso al usuario
            <strong>{{ userToBlock?.fullName || userToBlock?.email }}</strong>
            ? El usuario no podrá iniciar sesión en el sistema mientras permanezca bloqueado.
          </p>
          <div>
            <label
              class="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1"
            >
              Motivo del bloqueo
            </label>
            <input
              v-model="blockReason"
              type="text"
              class="w-full p-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-red-500 focus:border-red-500"
              placeholder="Indique el motivo del bloqueo..."
            />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <fwb-button @click="cancelBlock" color="alternative">
              {{ t('common.cancel') }}
            </fwb-button>
            <fwb-button @click="confirmBlock" color="red">Confirmar Bloqueo</fwb-button>
          </div>
        </div>
      </template>
    </fwb-modal>

    <!-- Modal Asignar Roles a Usuario -->
    <fwb-modal v-if="showAssignRolesModal" @close="closeAssignRolesModal" size="md">
      <template #header>
        <div>
          <div class="text-lg font-bold text-gray-900 dark:text-white">Asignar Rol a Usuario</div>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {{ userToAssignRoles?.fullName || userToAssignRoles?.email }}
          </p>
        </div>
      </template>
      <template #body>
        <div class="space-y-4">
          <div
            class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto p-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700"
          >
            <label
              v-for="r in assignableRoles"
              :key="r.id"
              class="flex items-start gap-2.5 p-2.5 rounded-lg border transition-all select-none text-xs"
              :class="[
                isAssigningSelf ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
                selectedUserRoleId === r.id
                  ? 'bg-blue-50/80 border-blue-300 dark:bg-blue-900/20 dark:border-blue-700 shadow-xs'
                  : 'bg-white border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-750',
              ]"
            >
              <input
                v-model="selectedUserRoleId"
                type="radio"
                name="modal-user-role"
                :value="r.id"
                :disabled="isAssigningSelf"
                class="mt-0.5 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:bg-gray-700 dark:border-gray-600 cursor-pointer disabled:cursor-not-allowed"
              />
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-bold text-gray-900 dark:text-white truncate">
                    {{ r.name }}
                  </span>
                  <span
                    class="px-1.5 py-0.5 text-[10px] font-semibold rounded"
                    :class="
                      r.type === 'CUSTOM'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300'
                        : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    "
                  >
                    {{ r.type === 'CUSTOM' ? 'CUSTOM' : 'SYSTEM' }}
                  </span>
                </div>
                <p
                  v-if="r.description"
                  class="text-[11px] text-gray-500 dark:text-gray-400 truncate mt-0.5"
                >
                  {{ r.description }}
                </p>
              </div>
            </label>
          </div>

          <p v-if="isAssigningSelf" class="text-xs text-amber-700 dark:text-amber-400 font-medium">
            No puedes modificar tu propio rol. Otro administrador debe realizar este cambio.
          </p>
          <p
            v-else-if="!selectedUserRoleId"
            class="text-xs text-red-600 dark:text-red-400 font-medium"
          >
            Debes seleccionar 1 rol para el usuario.
          </p>
          <p v-else-if="userRoleChanged" class="text-xs text-blue-600 dark:text-blue-400">
            Rol modificado: se actualizará al guardar.
          </p>

          <div class="flex justify-end gap-2 pt-2">
            <fwb-button @click="closeAssignRolesModal" color="alternative">Cancelar</fwb-button>
            <fwb-button
              @click="confirmAssignRoles"
              gradient="blue"
              :disabled="
                !selectedUserRoleId || !userRoleChanged || isAssigningSelf || assigningRoles
              "
            >
              {{ assigningRoles ? 'Guardando...' : 'Guardar Rol' }}
            </fwb-button>
          </div>
        </div>
      </template>
    </fwb-modal>
  </div>
</template>

<script setup lang="ts">
  import IconLucideSearch from '~icons/lucide/search';
  import IconLucideTrash from '~icons/lucide/trash';
  import IconLucideKey from '~icons/lucide/key';
  import { onMounted, ref, computed, watch } from 'vue';
  import { FwbModal, FwbButton, FwbAlert } from 'flowbite-vue';
  import { useUsers, normalizeUserRoleIds, isStringArray } from '@/composables/useUsers';
  import UserForm from '@/components/users/UserForm.vue';
  import UsersTable from '@/components/users/UsersTable.vue';
  import Pagination from '@/components/ui/Pagination.vue';
  import { useI18n } from 'vue-i18n';
  import { handleApiError } from '@/api/errorHandler';
  import { useAuthStore, type UserClaims } from '@/modules/auth';
  import Swal from 'sweetalert2';

  const { t } = useI18n();
  const authStore = useAuthStore();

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
    budget?: number;
    preferredZone?: string;
    preferredPropertyType?: string;
    preferredRooms?: number | string;
    address?: string;
    propertyIds?: string[];
  }

  const {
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
  } = useUsers();

  // Initialize status filter
  statusFilter.value = 'ALL';

  const showModal = ref(false);
  const isEditing = ref(false);
  const editingUser = ref<UserRecord | null>(null);
  const formKey = ref(0);

  const searchQuery = ref('');
  const searchTimeout = ref<ReturnType<typeof setTimeout>>();

  type ToastType = 'success' | 'error' | 'info';
  const toast = ref<{ visible: boolean; message: string; type: ToastType }>({
    visible: false,
    message: '',
    type: 'success',
  });

  const toAlertType = (type: ToastType): 'success' | 'info' | 'danger' =>
    type === 'error' ? 'danger' : type;

  const showDetailsModal = ref(false);
  const selectedUser = ref<UserRecord | null>(null);

  const showDeactivateModal = ref(false);
  const showRemoveModal = ref(false);
  const userToDeactivate = ref<UserRecord | null>(null);
  const userToRemove = ref<UserRecord | null>(null);
  const showBlockModal = ref(false);
  const userToBlock = ref<UserRecord | null>(null);
  const blockReason = ref('Bloqueado por administrador');

  const showAssignRolesModal = ref(false);
  const userToAssignRoles = ref<UserRecord | null>(null);
  /** Single role per user: sent to the backend as `[selectedUserRoleId]`. */
  const selectedUserRoleId = ref<string>('');
  const originalUserRoleId = ref<string>('');
  const assigningRoles = ref(false);

  const assignableRoles = computed(() => roles.value.filter((role) => role.active !== false));

  const currentAuthUserId = computed(() => {
    const claims = authStore.user as UserClaims | null;
    return claims?.sub ?? claims?.userId ?? claims?.id ?? null;
  });

  /** An administrator cannot change their own role. */
  const isAssigningSelf = computed(
    () =>
      currentAuthUserId.value !== null && userToAssignRoles.value?.id === currentAuthUserId.value
  );

  const userRoleChanged = computed(() => selectedUserRoleId.value !== originalUserRoleId.value);

  type ChangeDecision = 'update' | 'discard' | 'keep-editing';

  /**
   * Mandatory confirmation before persisting profile/role changes.
   * "Actualizar" → update · "Eliminar cambios" → discard · Esc → keep editing (no requests).
   */
  const askToConfirmChanges = async (): Promise<ChangeDecision> => {
    const result = await Swal.fire({
      icon: 'warning',
      title: '¿Confirmar actualización de cambios?',
      text: 'Estás a punto de modificar la información o el rol asignado de este usuario.',
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Eliminar cambios',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#dc2626',
      allowOutsideClick: false,
    });
    if (result.isConfirmed) return 'update';
    if (result.dismiss === Swal.DismissReason.cancel) return 'discard';
    return 'keep-editing';
  };

  const showToast = (message: string, type: ToastType = 'success') => {
    toast.value = { visible: true, message, type };
    setTimeout(() => {
      toast.value.visible = false;
    }, 5000);
  };

  const filteredUsers = computed(() => {
    let filtered = users.value;

    if (searchQuery.value && searchQuery.value.trim() !== '') {
      const searchTerm = searchQuery.value.trim().toLowerCase();
      filtered = filtered.filter((user) => {
        const fullName = user.fullName?.toLowerCase() || '';
        const email = user.email?.toLowerCase() || '';
        return fullName.includes(searchTerm) || email.includes(searchTerm);
      });
    }

    return filtered;
  });

  watch(statusFilter, () => {
    currentPage.value = 0;
    load();
  });

  watch(pageSize, () => {
    currentPage.value = 0;
    load();
  });

  const handleSearch = () => {
    currentPage.value = 0;
    clearTimeout(searchTimeout.value);
    searchTimeout.value = setTimeout(() => {
      load(searchQuery.value);
    }, 300);
  };

  const clearSearch = () => {
    searchQuery.value = '';
    currentPage.value = 0;
    load();
  };

  const openCreateModal = () => {
    editingUser.value = null;
    isEditing.value = false;
    formKey.value++;
    showModal.value = true;
  };

  const openEditModal = async (user: UserRecord) => {
    loading.value = true;
    try {
      const profile = await fetchUserProfile(user.id);
      // El perfil (user-service) trae su propio `id` y `roleIds`: se preservan el ID de
      // autenticación y los roles primarios para no apuntar update/assignRoles a otro registro.
      editingUser.value = {
        ...user,
        ...profile,
        id: user.id,
        primaryRoleIds: user.primaryRoleIds,
      };
      isEditing.value = true;
      formKey.value++;
      showModal.value = true;
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    } finally {
      loading.value = false;
    }
  };

  const closeModal = () => {
    showModal.value = false;
    editingUser.value = null;
  };

  const openDetailsModal = async (user: UserRecord) => {
    loading.value = true;
    try {
      const profile = await fetchUserProfile(user.id);
      selectedUser.value = { ...user, ...profile };
      showDetailsModal.value = true;
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    } finally {
      loading.value = false;
    }
  };

  const closeDetailsModal = () => {
    showDetailsModal.value = false;
    selectedUser.value = null;
  };

  /**
   * Edición: los datos de perfil van a `PUT /users/{id}` y los roles de la matriz a
   * `PUT /users/{id}/role`. Cada llamada solo se hace si hay algo que enviar.
   */
  const saveUserEdition = async (userId: string, formData: Record<string, unknown>) => {
    const { roleIds, ...profilePayload } = formData;
    if (Object.keys(profilePayload).length > 0) {
      await update(userId, profilePayload);
    }
    if (isStringArray(roleIds) && roleIds.length > 0) {
      await assignRoles(userId, roleIds);
    }
  };

  /** "Eliminar cambios": restores the form to its original state and closes without requests. */
  const discardUserEdition = () => {
    editingUser.value = null;
    formKey.value++;
    showModal.value = false;
    showToast('Los cambios fueron eliminados', 'info');
  };

  const handleSubmit = async (formData: Record<string, unknown>) => {
    const taxId = formData.taxId?.toString().trim().toLowerCase();
    if (formData.userType === 'OWNER' && taxId) {
      const duplicateOwner = users.value.find(
        (user) =>
          user.taxId?.toString().trim().toLowerCase() === taxId && user.id !== editingUser.value?.id
      );
      if (duplicateOwner) {
        showToast(t('users.view.duplicateCiWarning'), 'error');
        return;
      }
    }
    try {
      if (isEditing.value && editingUser.value) {
        const userId = editingUser.value.id;
        const decision = await askToConfirmChanges();
        if (decision === 'discard') {
          discardUserEdition();
          return;
        }
        if (decision === 'keep-editing') return;

        await saveUserEdition(userId, formData);
        showToast(t('users.view.userUpdated'));
      } else {
        await create(formData);
        showToast(t('users.view.userCreated'));
      }
      closeModal();
      clearSearch();
    } catch (e: unknown) {
      const appError = handleApiError(e);
      let errorMessage = appError.message;

      if (errorMessage.includes('TaxId already exists')) {
        errorMessage = t('users.view.duplicateCiWarning');
      } else if (errorMessage.includes('Email already exists')) {
        errorMessage = `⚠️ ${t('users.view.duplicateEmail')}`;
      }

      showToast(errorMessage, 'error');
      console.error('Error submitting user:', e);
    }
  };

  const handleDeactivate = (user: UserRecord) => {
    userToDeactivate.value = user;
    showDeactivateModal.value = true;
  };

  const confirmDeactivate = async () => {
    if (!userToDeactivate.value) return;
    try {
      await deactivate(userToDeactivate.value.id as string);
      showToast(t('users.view.userUpdated'));
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    } finally {
      showDeactivateModal.value = false;
      userToDeactivate.value = null;
    }
  };

  const cancelDeactivate = () => {
    showDeactivateModal.value = false;
    userToDeactivate.value = null;
  };

  const handleRemove = (user: UserRecord) => {
    userToRemove.value = user;
    showRemoveModal.value = true;
  };

  const confirmRemove = async () => {
    if (!userToRemove.value) return;
    try {
      await remove(userToRemove.value.id as string);
      showToast(t('users.view.userUpdated'));
      closeDetailsModal();
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    } finally {
      showRemoveModal.value = false;
      userToRemove.value = null;
    }
  };

  const cancelRemove = () => {
    showRemoveModal.value = false;
    userToRemove.value = null;
  };

  const handleReactivate = async (user: UserRecord) => {
    try {
      await reactivate(user.id as string);
      showToast(t('users.view.userUpdated'));
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    }
  };

  const handleResend = async (user: UserRecord) => {
    try {
      await resendPassword(user.email as string);
      showToast(t('users.view.resendSuccess', { email: user.email }));
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    }
  };

  const handleBlock = (user: UserRecord) => {
    userToBlock.value = user;
    blockReason.value = 'Bloqueado por administrador';
    showBlockModal.value = true;
  };

  const confirmBlock = async () => {
    if (!userToBlock.value) return;
    try {
      await block(userToBlock.value.id as string, blockReason.value);
      showToast(
        `Usuario ${userToBlock.value.fullName || userToBlock.value.email} bloqueado correctamente`
      );
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    } finally {
      showBlockModal.value = false;
      userToBlock.value = null;
    }
  };

  const cancelBlock = () => {
    showBlockModal.value = false;
    userToBlock.value = null;
  };

  const handleUnblock = async (user: UserRecord) => {
    try {
      await unblock(user.id as string);
      showToast(`Usuario ${user.fullName || user.email} desbloqueado exitosamente`);
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    }
  };

  const handleAdminResetPassword = async (user: UserRecord) => {
    if (
      confirm(
        `¿Está seguro de restablecer administrativamente la contraseña para ${
          user.fullName || user.email
        }? Se generará una contraseña temporal robusta y se enviará a su correo.`
      )
    ) {
      try {
        await adminResetPassword(user.id as string);
        showToast(
          `Contraseña restablecida exitosamente para ${user.email}. Se han enviado las nuevas credenciales por correo.`
        );
      } catch (e) {
        showToast(handleApiError(e).message, 'error');
      }
    }
  };

  // --- Asignación de Roles ---
  /** Pure: first current role of the user that exists among the assignable roles. */
  const resolveCurrentRoleId = (
    user: UserRecord,
    rolesList: { id: string; _id?: string; code?: string }[]
  ): string => {
    const knownIds = new Set(rolesList.map((role) => role.id));
    return normalizeUserRoleIds(user, rolesList).find((roleId) => knownIds.has(roleId)) ?? '';
  };

  const openAssignRolesModal = (user: UserRecord) => {
    const currentRoleId = resolveCurrentRoleId(user, assignableRoles.value);
    userToAssignRoles.value = user;
    selectedUserRoleId.value = currentRoleId;
    originalUserRoleId.value = currentRoleId;
    showAssignRolesModal.value = true;
  };

  const closeAssignRolesModal = () => {
    showAssignRolesModal.value = false;
    userToAssignRoles.value = null;
    selectedUserRoleId.value = '';
    originalUserRoleId.value = '';
  };

  /** "Eliminar cambios" in the shield modal: discard the selection without requests. */
  const discardAssignRolesChanges = () => {
    closeAssignRolesModal();
    showToast('Los cambios fueron eliminados', 'info');
  };

  const confirmAssignRoles = async () => {
    const user = userToAssignRoles.value;
    if (!user) return;
    if (isAssigningSelf.value) {
      showToast('No puedes modificar tu propio rol.', 'error');
      return;
    }
    if (!selectedUserRoleId.value) {
      showToast('Debes seleccionar 1 rol para el usuario.', 'error');
      return;
    }
    if (!userRoleChanged.value) {
      showToast('No hay cambios de rol para guardar.', 'info');
      return;
    }

    const decision = await askToConfirmChanges();
    if (decision === 'discard') {
      discardAssignRolesChanges();
      return;
    }
    if (decision === 'keep-editing') return;

    assigningRoles.value = true;
    try {
      await assignRoles(user.id, [selectedUserRoleId.value]);
      showToast('Rol actualizado correctamente');
      closeAssignRolesModal();
    } catch (e) {
      showToast(handleApiError(e).message, 'error');
    } finally {
      assigningRoles.value = false;
    }
  };

  onMounted(load);
</script>
