<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-xs">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs border-collapse">
        <thead class="bg-gray-50 dark:bg-gray-750 text-gray-700 dark:text-gray-300 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
          <tr>
            <th scope="col" class="py-3.5 px-4 font-bold min-w-[200px] sticky left-0 bg-gray-50 dark:bg-gray-750 z-10 shadow-xs">
              Módulo / Rol
            </th>
            <th
              v-for="role in roles"
              :key="role.roleId"
              scope="col"
              class="py-3 px-3 font-semibold text-center border-l border-gray-200 dark:border-gray-700 min-w-[220px]"
            >
              <div class="flex items-center justify-center gap-1">
                <span class="font-bold text-gray-900 dark:text-white">
                  {{ role.roleName }}
                </span>
                <span v-if="role.roleType === 'SYSTEM'" class="text-[10px]" title="Rol de Sistema">🔒</span>
              </div>
              <div class="text-[10px] text-gray-500 font-mono">
                {{ role.roleCode }}
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
          <tr
            v-for="mod in modules"
            :key="mod.code"
            class="hover:bg-gray-50/60 dark:hover:bg-gray-750/50"
          >
            <!-- Module Label -->
            <td class="py-3 px-4 sticky left-0 bg-white dark:bg-gray-800 z-10 shadow-xs">
              <div class="font-bold text-gray-900 dark:text-white">
                {{ mod.name }}
              </div>
              <div class="text-[10px] text-gray-500 dark:text-gray-400">
                {{ mod.code }}
              </div>
            </td>

            <!-- Per-Role Cells -->
            <td
              v-for="role in roles"
              :key="role.roleId + '-' + mod.code"
              class="py-3 px-3 border-l border-gray-200 dark:border-gray-700 align-top"
            >
              <div class="space-y-2">
                <!-- Access Type Selector -->
                <div class="flex items-center justify-between">
                  <span class="text-[10px] text-gray-400 font-medium">Tipo:</span>
                  <select
                    :value="getAccessType(role.roleId, mod.code)"
                    @change="handleSelectAccessType(role.roleId, mod.code, $event)"
                    class="text-[11px] py-0.5 px-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="MAC">MAC (Área general)</option>
                    <option value="RBAC">RBAC (Segregación)</option>
                    <option value="DAC">DAC (Temporal/Puntual)</option>
                  </select>
                </div>

                <!-- Scope Selector -->
                <div class="flex items-center justify-between">
                  <span class="text-[10px] text-gray-400 font-medium">Alcance:</span>
                  <select
                    :value="getScope(role.roleId, mod.code)"
                    @change="handleSelectScope(role.roleId, mod.code, $event)"
                    class="text-[11px] py-0.5 px-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="ANY">ANY (Todos)</option>
                    <option value="OWN">OWN (Propios)</option>
                    <option value="ASSIGNED">ASSIGNED (Asignados)</option>
                    <option value="MATCHED">MATCHED (Coincidentes)</option>
                  </select>
                </div>

                <!-- Actions Checkboxes Pills -->
                <div class="grid grid-cols-2 gap-1 bg-gray-50 dark:bg-gray-700/50 p-1.5 rounded-lg border border-gray-100 dark:border-gray-600">
                  <label
                    v-for="act in availableActions"
                    :key="act"
                    class="flex items-center gap-1 cursor-pointer select-none text-[11px]"
                  >
                    <input
                      type="checkbox"
                      :checked="hasAction(role.roleId, mod.code, act)"
                      @change="$emit('toggleAction', role.roleId, mod.code, act)"
                      class="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 dark:border-gray-600 focus:ring-0"
                    />
                    <span
                      :class="[
                        hasAction(role.roleId, mod.code, act)
                          ? 'font-bold text-gray-900 dark:text-white'
                          : 'text-gray-400 dark:text-gray-500',
                      ]"
                    >
                      {{ actionShortLabels[act] || act }}
                    </span>
                  </label>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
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
import { actionShortLabels } from '@/composables/useRoleMatrix';

const props = defineProps<{
  roles: RoleMatrixRow[];
  modules: ModuleInfo[];
  availableActions: string[];
}>();

const emit = defineEmits<{
  setAccessType: [roleId: string, moduleCode: string, accessType: AccessType];
  setScope: [roleId: string, moduleCode: string, scope: ScopeType];
  toggleAction: [roleId: string, moduleCode: string, action: string];
}>();

const getAccessType = (roleId: string, moduleCode: string): AccessType => {
  const role = props.roles.find((r) => r.roleId === roleId);
  if (!role || !role.moduleAccess) return 'RBAC';
  const access = role.moduleAccess[moduleCode];
  if (access && access.accessType) return access.accessType;
  return role.roleCode === 'ADMIN' ? 'MAC' : 'RBAC';
};

const handleSelectAccessType = (roleId: string, moduleCode: string, event: Event) => {
  const target = event.target as HTMLSelectElement;
  emit('setAccessType', roleId, moduleCode, target.value as AccessType);
};

const getScope = (roleId: string, moduleCode: string): ScopeType => {
  const role = props.roles.find((r) => r.roleId === roleId);
  if (!role || !role.moduleAccess) return 'ANY';
  const access = role.moduleAccess[moduleCode];
  return (access?.scope as ScopeType) || 'ANY';
};

const handleSelectScope = (roleId: string, moduleCode: string, event: Event) => {
  const target = event.target as HTMLSelectElement;
  emit('setScope', roleId, moduleCode, target.value as ScopeType);
};

const hasAction = (roleId: string, moduleCode: string, action: string): boolean => {
  const role = props.roles.find((r) => r.roleId === roleId);
  if (!role || !role.moduleAccess) return false;
  const access = role.moduleAccess[moduleCode];
  return Boolean(access && access.actions && access.actions.includes(action));
};
</script>

<style scoped>
.shadow-xs {
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}
</style>
