<template>
  <fwb-modal v-if="show" @close="$emit('close')" size="md">
    <template #header>
      <div class="flex items-center gap-2.5">
        <span
          class="p-2 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
        >
          <IconLucideEdit class="w-5 h-5" />
        </span>
        <div>
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">
            Modificar Rol: {{ editRoleForm.code }}
          </h3>
          <span
            v-if="editRoleForm.roleType === 'SYSTEM'"
            class="text-[10px] text-purple-600 dark:text-purple-400 font-semibold"
          >
            Rol de Sistema (Código protegido)
          </span>
        </div>
      </div>
    </template>

    <template #body>
      <form @submit.prevent="handleUpdateRole" class="space-y-4">
        <!-- Code (Readonly) -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Código del Rol (No modificable)
          </label>
          <input
            :value="editRoleForm.code"
            disabled
            class="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 text-sm rounded-lg p-2.5 font-mono cursor-not-allowed"
          />
        </div>

        <!-- Name -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Nombre Visible *
          </label>
          <input
            v-model="editRoleForm.name"
            type="text"
            required
            class="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
            Descripción del Rol *
          </label>
          <textarea
            v-model="editRoleForm.description"
            required
            rows="3"
            class="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
          ></textarea>
        </div>

        <!-- Active Checkbox -->
        <div class="flex items-center gap-2 pt-1">
          <input
            id="edit-role-active"
            v-model="editRoleForm.active"
            type="checkbox"
            class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600 cursor-pointer"
          />
          <label
            for="edit-role-active"
            class="text-sm font-medium text-gray-900 dark:text-white cursor-pointer"
          >
            Rol Activo en el Sistema
          </label>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <fwb-button type="button" @click="$emit('close')" color="alternative" size="sm">
            Cancelar
          </fwb-button>
          <fwb-button type="submit" :disabled="updatingRole" gradient="blue" size="sm">
            <IconLucideLoader v-if="updatingRole" class="w-4 h-4 animate-spin mr-1.5" />
            <span>{{ updatingRole ? 'Guardando...' : 'Guardar Cambios' }}</span>
          </fwb-button>
        </div>
      </form>
    </template>
  </fwb-modal>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';
  import { FwbModal, FwbButton } from 'flowbite-vue';
  import { accessControlService, type RoleMatrixRow } from '@/services/accessControlService';
  import { handleApiError } from '@/api/errorHandler';

  import IconLucideEdit from '~icons/lucide/edit';
  import IconLucideLoader from '~icons/lucide/loader';

  const props = defineProps<{
    show: boolean;
    role: RoleMatrixRow | null;
  }>();

  const emit = defineEmits<{
    close: [];
    updated: [];
    toast: [message: string, type: 'success' | 'error'];
  }>();

  const updatingRole = ref(false);
  const editRoleForm = ref({
    id: '',
    code: '',
    name: '',
    description: '',
    active: true,
    roleType: 'CUSTOM',
  });

  watch(
    () => props.role,
    (newRole) => {
      if (newRole) {
        editRoleForm.value = {
          id: newRole.roleId,
          code: newRole.roleCode,
          name: newRole.roleName,
          description: newRole.roleDescription,
          active: newRole.active !== false,
          roleType: newRole.roleType,
        };
      }
    },
    { immediate: true }
  );

  const handleUpdateRole = async () => {
    const name = editRoleForm.value.name.trim();
    const description = editRoleForm.value.description.trim();

    if (!name) {
      emit('toast', 'El nombre del rol es obligatorio', 'error');
      return;
    }

    if (!confirm(`¿Confirma guardar los cambios del rol "${name}"?`)) {
      return;
    }

    updatingRole.value = true;
    try {
      await accessControlService.updateRole(editRoleForm.value.id, {
        name,
        description,
        active: editRoleForm.value.active,
      });

      emit('toast', `Rol "${name}" actualizado exitosamente`, 'success');
      emit('updated');
      emit('close');
    } catch (error) {
      handleApiError(error);
    } finally {
      updatingRole.value = false;
    }
  };
</script>
