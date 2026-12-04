<template>
  <div class="app-page p-6 space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <span
            class="p-2 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
          >
            <IconLucideShieldCheck class="w-6 h-6" />
          </span>
          <div>
            <h1 class="text-2xl font-bold dark:text-white">Matriz de Roles y Permisos</h1>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Gestión centralizada de control de acceso para el rol Administrador con modelos teóricos MAC, RBAC y DAC.
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <!-- New Role Button (ABM) -->
        <button
          @click="openCreateRoleModal"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-all focus:ring-4 focus:ring-emerald-300 dark:focus:ring-emerald-800 cursor-pointer"
        >
          <IconLucidePlus class="w-4 h-4" />
          <span>Nuevo Rol</span>
        </button>

        <!-- Audit Center Link -->
        <router-link
          to="/dashboard/admin/audit?tab=access_control"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800 dark:hover:bg-purple-900/50 transition-colors"
          title="Monitoreo de logs de auditoría de control de acceso"
        >
          <IconLucideHistory class="w-4 h-4" />
          <span>Auditoría de Roles</span>
        </router-link>

        <router-link
          to="/dashboard/admin/users"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
        >
          <IconLucideUsers class="w-4 h-4" />
          Usuarios
        </router-link>

        <button
          @click="resetChanges"
          :disabled="!isDirty || saving"
          class="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          title="Deshacer cambios no guardados"
        >
          <IconLucideRotateCcw class="w-4 h-4" />
          Restablecer
        </button>

        <button
          @click="confirmSaveMatrix"
          :disabled="saving"
          class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 disabled:opacity-60 cursor-pointer"
        >
          <IconLucideLoader v-if="saving" class="w-4 h-4 animate-spin" />
          <IconLucideSave v-else class="w-4 h-4" />
          <span>{{ saving ? 'Guardando...' : 'Guardar Matriz' }}</span>
          <span
            v-if="isDirty"
            class="ml-1 px-1.5 py-0.5 text-xs font-semibold bg-blue-800 text-blue-100 rounded-full"
          >
            Modificado
          </span>
        </button>
      </div>
    </div>

    <!-- Theoretical Access Control Concepts Card -->
    <!-- <AccessModelsBanner /> -->

    <!-- Alert / Toast -->
    <div
      v-if="toast.visible"
      class="p-4 rounded-xl flex items-center justify-between transition-all shadow-sm"
      :class="[
        toast.type === 'success'
          ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800'
          : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
      ]"
    >
      <div class="flex items-center gap-2">
        <IconLucideCheckCircle
          v-if="toast.type === 'success'"
          class="w-5 h-5 text-green-600 dark:text-green-400"
        />
        <IconLucideAlertCircle v-else class="w-5 h-5 text-red-600 dark:text-red-400" />
        <span class="text-sm font-medium">{{ toast.message }}</span>
      </div>
      <button
        @click="toast.visible = false"
        class="text-xs font-semibold hover:underline opacity-80 cursor-pointer"
      >
        Cerrar
      </button>
    </div>

    <!-- Controls Bar (3 Rows) -->
    <div
      class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs divide-y divide-gray-100 dark:divide-gray-700/80"
    >
      <!-- FILA 1: Selector de Modo de Vista -->
      <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Modo de visualización
          </span>
          <span
            class="hidden sm:inline-block text-xs text-gray-400 dark:text-gray-500"
          >
            — {{ viewMode === 'role' ? 'Editando permisos de un rol específico' : 'Comparativa global de todos los roles' }}
          </span>
        </div>

        <div
          class="inline-flex p-1 rounded-lg bg-gray-100 dark:bg-gray-900/60 border border-gray-200/70 dark:border-gray-700"
          role="group"
        >
          <button
            type="button"
            @click="viewMode = 'role'"
            class="px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer"
            :class="[
              viewMode === 'role'
                ? 'bg-gray-900 text-white shadow-xs dark:bg-gray-100 dark:text-gray-900'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white',
            ]"
          >
            Detalle por Rol
          </button>
          <button
            type="button"
            @click="viewMode = 'matrix'"
            class="px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer"
            :class="[
              viewMode === 'matrix'
                ? 'bg-gray-900 text-white shadow-xs dark:bg-gray-100 dark:text-gray-900'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white',
            ]"
          >
            Matriz Completa
          </button>
        </div>
      </div>

      <!-- FILA 2: Píldoras de Selección de Rol (Visible solo en modo 'role') -->
      <div
        v-if="viewMode === 'role'"
        class="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2.5"
      >
        <span class="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0">
          Rol activo:
        </span>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="role in rolesList"
            :key="role.roleId"
            type="button"
            @click="selectedRoleCode = role.roleCode"
            class="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5"
            :class="[
              selectedRoleCode === role.roleCode
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600',
            ]"
          >
            <span>{{ role.roleName }} ({{ role.roleCode }})</span>
            <span
              v-if="role.roleType === 'SYSTEM'"
              class="text-[10px] opacity-75"
              title="Rol de Sistema protegido"
            >
              🔒
            </span>
          </button>

          <!-- Quick Add Role Pill -->
          <button
            type="button"
            @click="openCreateRoleModal"
            class="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1"
            title="Crear nuevo rol de seguridad"
          >
            <IconLucidePlus class="w-3.5 h-3.5" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      <!-- FILA 3: Buscador de Módulos -->
      <div class="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="relative flex-1 max-w-md">
          <div
            class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400"
          >
            <IconLucideSearch class="w-4 h-4" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Filtrar módulos..."
            class="w-full pl-9 pr-8 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute inset-y-0 right-0 flex items-center pr-2.5 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
            title="Limpiar búsqueda"
          >
            ✕
          </button>
        </div>

        <span class="text-xs text-gray-400 dark:text-gray-500">
          Mostrando {{ filteredModules.length }} módulo(s)
        </span>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="p-12 text-center text-gray-500">
      <IconLucideLoader class="w-8 h-8 mx-auto mb-2 animate-spin text-blue-600" />
      <p class="text-sm">Cargando matriz de roles y permisos...</p>
    </div>

    <!-- MODE 1: Granular Role View (Selected Role) -->
    <RoleGranularTable
      v-else-if="viewMode === 'role' && currentRole"
      :role="currentRole"
      :modules="filteredModules"
      :available-actions="availableActions"
      @edit-role="openEditRoleModal"
      @delete-role="confirmDeleteRole"
      @set-access-type="setAccessType"
      @set-scope="setScope"
      @toggle-action="toggleAction"
      @grant-all-actions="grantAllActions"
      @revoke-all-actions="revokeAllActions"
      @bulk-set-access-type="bulkSetAccessTypeForRole"
      @grant-all-for-role="grantAllForRole"
    />

    <!-- MODE 2: Full Matrix Grid View (All Roles Across All Modules) -->
    <FullPermissionsMatrix
      v-else-if="viewMode === 'matrix'"
      :roles="rolesList"
      :modules="filteredModules"
      :available-actions="availableActions"
      @set-access-type="setAccessType"
      @set-scope="setScope"
      @toggle-action="toggleAction"
    />

    <!-- MODAL: Crear Rol (ABM) -->
    <CreateRoleModal
      :show="showCreateRoleModal"
      :roles-list="rolesList"
      @close="showCreateRoleModal = false"
      @created="handleRoleCreated"
      @toast="showToast"
    />

    <!-- MODAL: Editar Rol (ABM) -->
    <EditRoleModal
      :show="showEditRoleModal"
      :role="roleToEdit"
      @close="showEditRoleModal = false"
      @updated="handleRoleUpdated"
      @toast="showToast"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue';
  import Swal from 'sweetalert2';
  import { accessControlService, type RoleMatrixRow } from '@/services/accessControlService';
  import { handleApiError } from '@/api/errorHandler';
  import { useRoleMatrix } from '@/composables/useRoleMatrix';

  // Sub-Components
  import RoleGranularTable from '@/components/access-control/RoleGranularTable.vue';
  import FullPermissionsMatrix from '@/components/access-control/FullPermissionsMatrix.vue';
  import CreateRoleModal from '@/components/access-control/CreateRoleModal.vue';
  import EditRoleModal from '@/components/access-control/EditRoleModal.vue';

  // Icons
  import IconLucideShieldCheck from '~icons/lucide/shield-check';
  import IconLucideUsers from '~icons/lucide/users';
  import IconLucideSave from '~icons/lucide/save';
  import IconLucideRotateCcw from '~icons/lucide/rotate-ccw';
  import IconLucideSearch from '~icons/lucide/search';
  import IconLucideLoader from '~icons/lucide/loader';
  import IconLucideCheckCircle from '~icons/lucide/check-circle';
  import IconLucideAlertCircle from '~icons/lucide/alert-circle';
  import IconLucidePlus from '~icons/lucide/plus';
  import IconLucideHistory from '~icons/lucide/history';

  const {
    loading,
    saving,
    searchQuery,
    viewMode,
    isDirty,
    selectedRoleCode,
    toast,
    showToast,
    availableActions,
    rolesList,
    currentRole,
    filteredModules,
    setAccessType,
    setScope,
    toggleAction,
    grantAllActions,
    revokeAllActions,
    bulkSetAccessTypeForRole,
    grantAllForRole,
    loadMatrix,
    resetChanges,
    saveMatrix,
  } = useRoleMatrix();

  // Modal States
  const showCreateRoleModal = ref(false);
  const showEditRoleModal = ref(false);
  const roleToEdit = ref<RoleMatrixRow | null>(null);

  const openCreateRoleModal = () => {
    showCreateRoleModal.value = true;
  };

  const openEditRoleModal = (role: RoleMatrixRow) => {
    roleToEdit.value = role;
    showEditRoleModal.value = true;
  };

  const handleRoleCreated = async (roleCode: string) => {
    await loadMatrix();
    selectedRoleCode.value = roleCode;
  };

  const handleRoleUpdated = async () => {
    await loadMatrix();
  };

  const confirmSaveMatrix = async () => {
    const result = await Swal.fire({
      title: '¿Confirmar cambios en Matriz de Permisos?',
      text: 'Esta acción modificará los permisos de acceso efectivos de los roles en todo el sistema.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, guardar cambios',
      cancelButtonText: 'Cancelar',
      focusCancel: true,
    });
    if (result.isConfirmed) {
      await saveMatrix();
    }
  };

  const confirmDeleteRole = async (role: RoleMatrixRow) => {
    if (role.roleType === 'SYSTEM') {
      Swal.fire({
        icon: 'error',
        title: 'Acción No Permitida',
        text: 'Los roles reservados del sistema (ADMIN, OSI, SEGURIDAD, AGENT, OWNER, INTERESTED_CLIENT) están protegidos y no pueden eliminarse.',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    const result = await Swal.fire({
      title: '¿Eliminar Rol?',
      html: `¿Estás seguro de que deseas eliminar permanentemente el rol <strong>${role.roleName}</strong> (<code>${role.roleCode}</code>)?<br/><br/><span style="font-size: 0.85em; color: #ef4444;">Esta acción removerá el rol y todas sus asignaciones en el sistema.</span>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      focusCancel: true,
    });

    if (result.isConfirmed) {
      try {
        await accessControlService.deleteRole(role.roleId);
        showToast(`Rol "${role.roleName}" eliminado exitosamente`, 'success');
        await loadMatrix();
        selectedRoleCode.value = 'ADMIN';
      } catch (error) {
        handleApiError(error);
      }
    }
  };

  onMounted(loadMatrix);
</script>
