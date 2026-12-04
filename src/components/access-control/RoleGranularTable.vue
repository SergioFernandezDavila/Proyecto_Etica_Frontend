<template>
  <div class="space-y-4">
    <!-- Role Info Banner with ABM Actions -->
    <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400 flex items-center justify-center font-bold">
          {{ role.roleCode.charAt(0) }}
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-base font-bold text-gray-900 dark:text-white">
              {{ role.roleName }}
            </h3>
            <span class="px-2 py-0.5 text-xs font-semibold rounded bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 font-mono">
              {{ role.roleCode }}
            </span>
            <span
              class="px-2 py-0.5 text-xs font-semibold rounded"
              :class="role.roleType === 'SYSTEM' ? 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'"
            >
              {{ role.roleType === 'SYSTEM' ? '🛡️ Rol de Sistema (Protegido)' : 'Personalizado' }}
            </span>
            <span
              class="px-2 py-0.5 text-xs font-semibold rounded"
              :class="role.active ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'"
            >
              {{ role.active ? 'Activo' : 'Inactivo' }}
            </span>
          </div>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {{ role.roleDescription }}
          </p>
        </div>
      </div>

      <!-- ABM & Quick actions for this role -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Edit Role (ABM) -->
        <button
          @click="$emit('editRole', role)"
          class="px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors inline-flex items-center gap-1 cursor-pointer"
          title="Modificar nombre, descripción o estado del rol"
        >
          <IconLucideEdit class="w-3.5 h-3.5" />
          <span>Editar Rol</span>
        </button>

        <!-- Delete Role (ABM) -->
        <button
          v-if="role.roleType === 'CUSTOM'"
          @click="$emit('deleteRole', role)"
          class="px-2.5 py-1 text-xs font-medium rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
          title="Eliminar rol personalizado del sistema"
        >
          <IconLucideTrash2 class="w-3.5 h-3.5" />
          <span>Eliminar Rol</span>
        </button>

        <span
          v-else
          class="text-[11px] text-gray-400 dark:text-gray-500 italic px-2 py-1 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-100 dark:border-gray-700"
          title="Los roles del sistema son esenciales y están protegidos contra eliminación"
        >
          🔒 Rol protegido
        </span>

        <div class="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden lg:block"></div>

        <!-- Quick Permissions Buttons -->
        <button
          @click="$emit('bulkSetAccessType', role.roleId, 'MAC')"
          class="px-2 py-1 text-xs font-medium rounded bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 transition-colors cursor-pointer"
        >
          Todos MAC
        </button>
        <button
          @click="$emit('bulkSetAccessType', role.roleId, 'RBAC')"
          class="px-2 py-1 text-xs font-medium rounded bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 transition-colors cursor-pointer"
        >
          Todos RBAC
        </button>
        <button
          @click="$emit('bulkSetAccessType', role.roleId, 'DAC')"
          class="px-2 py-1 text-xs font-medium rounded bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 transition-colors cursor-pointer"
        >
          Todos DAC
        </button>
        <button
          @click="$emit('grantAllForRole', role.roleId)"
          class="px-2 py-1 text-xs font-medium rounded bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-300 transition-colors cursor-pointer"
        >
          Activar Todo
        </button>
      </div>
    </div>

    <!-- Modules Table for Current Role (Conceder y Quitar Permisos) -->
    <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-xs">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-50 dark:bg-gray-700/50 text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th scope="col" class="py-3 px-4 font-semibold w-1/4">
                Módulo / Recurso
              </th>
              <th scope="col" class="py-3 px-4 font-semibold w-1/5">
                Tipo de Acceso (Teórico)
              </th>
              <th scope="col" class="py-3 px-3 font-semibold text-center w-36">
                Alcance (Scope)
              </th>
              <th scope="col" class="py-3 px-4 font-semibold w-1/3 text-center">
                Casillas de Acceso (Conceder / Quitar)
              </th>
              <th scope="col" class="py-3 px-4 font-semibold text-right">
                Acciones Rápidas
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <tr
              v-for="mod in modules"
              :key="mod.code"
              class="hover:bg-gray-50/80 dark:hover:bg-gray-750 transition-colors"
            >
              <!-- Module Name & Description -->
              <td class="py-3.5 px-4">
                <div class="flex items-start gap-2.5">
                  <span class="mt-0.5 p-1.5 rounded-lg bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                    <IconLucideLayers class="w-4 h-4" />
                  </span>
                  <div>
                    <div class="font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                      <span>{{ mod.name }}</span>
                      <span class="text-[11px] px-1.5 py-0.2 bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 rounded font-mono">
                        {{ mod.code }}
                      </span>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {{ mod.description }}
                    </p>
                  </div>
                </div>
              </td>

              <!-- Access Type Selector (MAC / RBAC / DAC) -->
              <td class="py-3.5 px-4">
                <div class="space-y-1.5">
                  <div class="inline-flex rounded-lg shadow-2xs border border-gray-200 dark:border-gray-600 p-0.5 bg-gray-50 dark:bg-gray-700">
                    <button
                      v-for="typeOption in ['MAC', 'RBAC', 'DAC']"
                      :key="typeOption"
                      type="button"
                      @click="$emit('setAccessType', role.roleId, mod.code, typeOption as AccessType)"
                      class="px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer"
                      :class="[
                        getAccessType(mod.code) === typeOption
                          ? getAccessTypeBadgeClass(typeOption as AccessType)
                          : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white',
                      ]"
                      :title="getAccessTypeDefinition(typeOption as AccessType)"
                    >
                      {{ typeOption }}
                    </button>
                  </div>
                  <div class="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full" :class="getAccessTypeDotClass(getAccessType(mod.code))"></span>
                    <span>{{ getAccessTypeDefinition(getAccessType(mod.code)) }}</span>
                  </div>
                </div>
              </td>

              <!-- Scope Selector (ANY / OWN / ASSIGNED / MATCHED) -->
              <td class="py-3.5 px-3 text-center">
                <select
                  :value="getScope(mod.code)"
                  @change="handleSelectScope(mod.code, $event)"
                  class="text-xs py-1 px-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  title="Alcance operativo del permiso"
                >
                  <option value="ANY">Todos (ANY)</option>
                  <option value="OWN">Propios (OWN)</option>
                  <option value="ASSIGNED">Asignados (ASSIGNED)</option>
                  <option value="MATCHED">Coincidentes (MATCHED)</option>
                </select>
              </td>

              <!-- Access Checkboxes (create, read, update, delete) -->
              <td class="py-3.5 px-4">
                <div class="flex items-center justify-center gap-4">
                  <label
                    v-for="act in availableActions"
                    :key="act"
                    class="flex items-center gap-1.5 cursor-pointer select-none text-xs"
                  >
                    <input
                      type="checkbox"
                      :checked="hasAction(mod.code, act)"
                      @change="$emit('toggleAction', role.roleId, mod.code, act)"
                      class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600 cursor-pointer"
                    />
                    <span
                      class="font-medium"
                      :class="[
                        hasAction(mod.code, act)
                          ? 'text-gray-900 dark:text-white font-semibold'
                          : 'text-gray-500 dark:text-gray-400',
                      ]"
                    >
                      {{ actionLabels[act] || act }}
                    </span>
                  </label>
                </div>
              </td>

              <!-- Quick Action Buttons for Row -->
              <td class="py-3.5 px-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    @click="$emit('grantAllActions', role.roleId, mod.code)"
                    class="px-2 py-1 text-[11px] font-medium text-blue-600 hover:bg-blue-50 rounded dark:text-blue-400 dark:hover:bg-blue-950/40 cursor-pointer"
                  >
                    Todos
                  </button>
                  <span class="text-gray-300 dark:text-gray-600">|</span>
                  <button
                    type="button"
                    @click="$emit('revokeAllActions', role.roleId, mod.code)"
                    class="px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50 rounded dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    Ninguno
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  RoleMatrixRow,
  ModuleInfo,
  AccessType,
  ScopeType,
} from '@/services/accessControlService';
import { actionLabels } from '@/composables/useRoleMatrix';

import IconLucideEdit from '~icons/lucide/edit';
import IconLucideTrash2 from '~icons/lucide/trash-2';
import IconLucideLayers from '~icons/lucide/layers';

const props = defineProps<{
  role: RoleMatrixRow;
  modules: ModuleInfo[];
  availableActions: string[];
}>();

const emit = defineEmits<{
  editRole: [role: RoleMatrixRow];
  deleteRole: [role: RoleMatrixRow];
  setAccessType: [roleId: string, moduleCode: string, accessType: AccessType];
  setScope: [roleId: string, moduleCode: string, scope: ScopeType];
  toggleAction: [roleId: string, moduleCode: string, action: string];
  grantAllActions: [roleId: string, moduleCode: string];
  revokeAllActions: [roleId: string, moduleCode: string];
  bulkSetAccessType: [roleId: string, accessType: AccessType];
  grantAllForRole: [roleId: string];
}>();

const getAccessType = (moduleCode: string): AccessType => {
  const access = props.role.moduleAccess?.[moduleCode];
  if (access && access.accessType) return access.accessType;
  return props.role.roleCode === 'ADMIN' ? 'MAC' : 'RBAC';
};

const getScope = (moduleCode: string): ScopeType => {
  const access = props.role.moduleAccess?.[moduleCode];
  return (access?.scope as ScopeType) || 'ANY';
};

const handleSelectScope = (moduleCode: string, event: Event) => {
  const target = event.target as HTMLSelectElement;
  emit('setScope', props.role.roleId, moduleCode, target.value as ScopeType);
};

const hasAction = (moduleCode: string, action: string): boolean => {
  const access = props.role.moduleAccess?.[moduleCode];
  return Boolean(access && access.actions && access.actions.includes(action));
};

const getAccessTypeDefinition = (type: AccessType): string => {
  switch (type) {
    case 'MAC':
      return 'Función / Área general';
    case 'RBAC':
      return 'Segregación / Restricción de funciones';
    case 'DAC':
      return 'Temporal / Puntual';
    default:
      return type;
  }
};

const getAccessTypeBadgeClass = (type: AccessType): string => {
  switch (type) {
    case 'MAC':
      return 'bg-purple-600 text-white shadow-xs';
    case 'RBAC':
      return 'bg-blue-600 text-white shadow-xs';
    case 'DAC':
      return 'bg-amber-600 text-white shadow-xs';
    default:
      return 'bg-gray-700 text-white';
  }
};

const getAccessTypeDotClass = (type: AccessType): string => {
  switch (type) {
    case 'MAC':
      return 'bg-purple-500';
    case 'RBAC':
      return 'bg-blue-500';
    case 'DAC':
      return 'bg-amber-500';
    default:
      return 'bg-gray-400';
  }
};
</script>

<style scoped>
.shadow-2xs {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
.shadow-xs {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
</style>
