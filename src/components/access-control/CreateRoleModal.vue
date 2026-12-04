<template>
  <fwb-modal v-if="show" @close="$emit('close')" size="md">
    <template #header>
      <div class="flex items-center gap-2.5">
        <span
          class="p-2 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
        >
          <IconLucidePlus class="w-5 h-5" />
        </span>
        <h3 class="text-lg font-bold text-gray-900 dark:text-white">
          Crear Nuevo Rol de Seguridad
        </h3>
      </div>
    </template>

    <template #body>
      <form @submit.prevent="handleCreateRole" class="space-y-4">
        <!-- Code -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Código del Rol *
          </label>
          <input
            v-model="createRoleForm.code"
            type="text"
            required
            placeholder="Ej. AUDITOR, SUPERVISOR_ZONA..."
            class="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 p-2.5 uppercase font-mono"
          />
          <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            Identificador único del rol en mayúsculas sin espacios (ej. AUDITOR_GENERAL).
          </p>
        </div>

        <!-- Name -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Nombre Visible *
          </label>
          <input
            v-model="createRoleForm.name"
            type="text"
            required
            placeholder="Ej. Auditor de Cumplimiento"
            class="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 p-2.5"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Descripción del Rol *
          </label>
          <textarea
            v-model="createRoleForm.description"
            required
            rows="3"
            placeholder="Descripción de responsabilidades y alcance funcional del rol..."
            class="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 p-2.5"
          ></textarea>
        </div>

        <!-- Permissions Template -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Plantilla de Permisos Iniciales
          </label>
          <select
            v-model="createRoleForm.template"
            class="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 p-2.5"
          >
            <option value="EMPTY">Permisos vacíos (configurar en la matriz)</option>
            <option value="AGENT">Clonar base de Agente Inmobiliario</option>
            <option value="CLIENT">Clonar base de Cliente</option>
          </select>
          <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            Podrás afinar individualmente cada permiso en la matriz tras la creación.
          </p>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <fwb-button type="button" @click="$emit('close')" color="alternative" size="sm">
            Cancelar
          </fwb-button>
          <fwb-button type="submit" :disabled="creatingRole" gradient="green" size="sm">
            <IconLucideLoader v-if="creatingRole" class="w-4 h-4 animate-spin mr-1.5" />
            <span>{{ creatingRole ? 'Creando...' : 'Crear y Configurar' }}</span>
          </fwb-button>
        </div>
      </form>
    </template>
  </fwb-modal>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';
  import { FwbModal, FwbButton } from 'flowbite-vue';
  import {
    accessControlService,
    type RoleMatrixRow,
    type ScopeType,
    type PermissionEntry,
  } from '@/services/accessControlService';
  import { handleApiError } from '@/api/errorHandler';

  import IconLucidePlus from '~icons/lucide/plus';
  import IconLucideLoader from '~icons/lucide/loader';

  const props = defineProps<{
    show: boolean;
    rolesList: RoleMatrixRow[];
  }>();

  const emit = defineEmits<{
    close: [];
    created: [roleCode: string];
    toast: [message: string, type: 'success' | 'error'];
  }>();

  const creatingRole = ref(false);
  const createRoleForm = ref({
    code: '',
    name: '',
    description: '',
    template: 'EMPTY',
  });

  const resetForm = () => {
    createRoleForm.value = {
      code: '',
      name: '',
      description: '',
      template: 'EMPTY',
    };
  };

  watch(
    () => props.show,
    (val) => {
      if (val) {
        resetForm();
      }
    }
  );

  const handleCreateRole = async () => {
    const code = createRoleForm.value.code.trim().toUpperCase();
    const name = createRoleForm.value.name.trim();
    const description = createRoleForm.value.description.trim();

    if (!code || !name) {
      emit('toast', 'El código y el nombre del rol son obligatorios', 'error');
      return;
    }

    creatingRole.value = true;
    try {
      const initialPermissions: PermissionEntry[] = [];

      if (createRoleForm.value.template === 'AGENT') {
        const agentRole = props.rolesList.find((r) => r.roleCode === 'AGENT');
        if (agentRole && agentRole.moduleAccess) {
          Object.entries(agentRole.moduleAccess).forEach(([resource, acc]) => {
            (acc.actions || []).forEach((act) => {
              initialPermissions.push({
                resource,
                action: act,
                scope: (acc.scope as ScopeType) || 'ANY',
                accessType: acc.accessType || 'RBAC',
              });
            });
          });
        }
      } else if (createRoleForm.value.template === 'CLIENT') {
        initialPermissions.push(
          { resource: 'properties', action: 'read', scope: 'ANY', accessType: 'RBAC' },
          { resource: 'visits', action: 'create', scope: 'OWN', accessType: 'RBAC' }
        );
      }

      const created = await accessControlService.createRole({
        code,
        name,
        description,
        permissions: initialPermissions,
      });

      emit('toast', `Rol "${created.name}" (${created.code}) creado exitosamente`, 'success');
      emit('created', created.code);
      emit('close');
    } catch (error) {
      handleApiError(error);
    } finally {
      creatingRole.value = false;
    }
  };
</script>
