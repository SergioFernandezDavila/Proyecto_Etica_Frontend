<template>
  <div class="space-y-6">
    <!-- Security KPIs -->
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-base font-bold text-gray-900 dark:text-white">
          Panel de Seguridad y Sesiones Activas
        </h3>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          Estado global de cuentas, políticas de acceso y sesiones activas en el sistema.
        </p>
      </div>
      <fwb-button @click="loadAll" :disabled="loading" color="alternative" size="sm">
        <div class="flex items-center gap-1.5">
          <IconLucideRotateCcw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          <span>Actualizar</span>
        </div>
      </fwb-button>
    </div>

    <div v-if="dashboard" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <div class="app-card p-4 border border-gray-200 dark:border-gray-700">
        <p class="text-xs font-medium text-gray-500 dark:text-gray-400">Total Usuarios</p>
        <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">{{ dashboard.totalUsers }}</p>
      </div>
      <div class="app-card p-4 border border-emerald-200 dark:border-emerald-800">
        <p class="text-xs font-medium text-emerald-700 dark:text-emerald-400">Activos</p>
        <p class="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">{{ dashboard.activeUsers }}</p>
      </div>
      <div class="app-card p-4 border border-red-200 dark:border-red-800">
        <p class="text-xs font-medium text-red-700 dark:text-red-400">Bloqueados</p>
        <p class="text-2xl font-bold text-red-700 dark:text-red-300 mt-1">{{ dashboard.lockedAccounts }}</p>
      </div>
      <div class="app-card p-4 border border-amber-200 dark:border-amber-800">
        <p class="text-xs font-medium text-amber-700 dark:text-amber-400">Claves Vencidas</p>
        <p class="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">{{ dashboard.expiredPasswords }}</p>
      </div>
      <div class="app-card p-4 border border-blue-200 dark:border-blue-800">
        <p class="text-xs font-medium text-blue-700 dark:text-blue-400">Con MFA / 2FA</p>
        <p class="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">{{ dashboard.mfaEnabledUsers }}</p>
      </div>
      <div class="app-card p-4 border border-purple-200 dark:border-purple-800">
        <p class="text-xs font-medium text-purple-700 dark:text-purple-400">Sesiones Activas</p>
        <p class="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-1">{{ dashboard.activeSessions }}</p>
      </div>
    </div>

    <!-- Active Sessions Filter & Table -->
    <div class="app-card p-4 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h4 class="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <IconLucideShieldCheck class="w-4 h-4 text-blue-600 dark:text-blue-400" />
          Sesiones Activas ({{ sessions.length }})
        </h4>
        <div class="flex items-center gap-2">
          <input
            v-model="userIdFilter"
            type="text"
            placeholder="Filtrar por User ID..."
            class="app-input text-sm max-w-xs"
            @keyup.enter="loadSessions"
          />
          <fwb-button @click="loadSessions" gradient="blue" size="sm">Buscar</fwb-button>
          <fwb-button
            v-if="userIdFilter.trim()"
            @click="confirmRevokeAllForUser(userIdFilter.trim())"
            color="red"
            size="sm"
          >
            Revocar Usuario
          </fwb-button>
        </div>
      </div>

      <div v-if="loadingSessions" class="py-8 text-center text-sm text-gray-500">
        Cargando sesiones activas...
      </div>
      <div v-else-if="sessions.length === 0" class="py-8 text-center text-sm text-gray-500">
        No hay sesiones activas para los criterios seleccionados.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm text-left text-gray-600 dark:text-gray-300">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
            <tr>
              <th class="px-4 py-3">Usuario / Email</th>
              <th class="px-4 py-3">User ID</th>
              <th class="px-4 py-3">IP</th>
              <th class="px-4 py-3">Agente / Dispositivo</th>
              <th class="px-4 py-3">Creada</th>
              <th class="px-4 py-3">Expira</th>
              <th class="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="session in sessions" :key="session.id" class="hover:bg-gray-50 dark:hover:bg-gray-800/40">
              <td class="px-4 py-3 font-medium text-gray-900 dark:text-white">
                {{ session.userEmail || '-' }}
              </td>
              <td class="px-4 py-3 font-mono text-xs">{{ session.userId }}</td>
              <td class="px-4 py-3 font-mono text-xs">{{ session.ipAddress || '-' }}</td>
              <td class="px-4 py-3 max-w-xs truncate" :title="session.userAgent">
                {{ session.userAgent || '-' }}
              </td>
              <td class="px-4 py-3 text-xs">{{ formatDate(session.createdAt) }}</td>
              <td class="px-4 py-3 text-xs">{{ formatDate(session.expiresAt) }}</td>
              <td class="px-4 py-3 text-right">
                <button
                  @click="confirmRevokeSession(session)"
                  class="px-2.5 py-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/60 rounded-lg border border-red-200 dark:border-red-900/50 cursor-pointer"
                >
                  Revocar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { FwbButton } from 'flowbite-vue';
import Swal from 'sweetalert2';
import IconLucideRotateCcw from '~icons/lucide/rotate-ccw';
import IconLucideShieldCheck from '~icons/lucide/shield-check';
import {
  userService,
  type SecurityDashboardData,
  type UserSession,
} from '@/services/userService';
import { handleApiError } from '@/api/errorHandler';
import { getLocaleString } from '@/locales/i18n';
import { formatDisplayDateTime } from '@/utils/dateTime';

const loading = ref(false);
const loadingSessions = ref(false);
const dashboard = ref<SecurityDashboardData | null>(null);
const sessions = ref<UserSession[]>([]);
const userIdFilter = ref('');

const formatDate = (iso?: string) => {
  if (!iso) return '-';
  return formatDisplayDateTime(iso, getLocaleString());
};

const loadDashboard = async () => {
  dashboard.value = await userService.getSecurityDashboard();
};

const loadSessions = async () => {
  loadingSessions.value = true;
  try {
    sessions.value = await userService.getActiveSessions(userIdFilter.value.trim() || undefined);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Error', text: handleApiError(err).message });
  } finally {
    loadingSessions.value = false;
  }
};

const loadAll = async () => {
  loading.value = true;
  try {
    await Promise.all([loadDashboard(), loadSessions()]);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Error', text: handleApiError(err).message });
  } finally {
    loading.value = false;
  }
};

const confirmRevokeSession = async (session: UserSession) => {
  const result = await Swal.fire({
    title: '¿Revocar Sesión?',
    text: `Se cerrará la sesión de ${session.userEmail || session.userId} (IP: ${session.ipAddress || 'N/A'}).`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Sí, revocar',
    cancelButtonText: 'Cancelar',
  });
  if (result.isConfirmed) {
    try {
      await userService.revokeSession(session.id);
      await loadAll();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: handleApiError(err).message });
    }
  }
};

const confirmRevokeAllForUser = async (userId: string) => {
  const result = await Swal.fire({
    title: '¿Revocar todas las sesiones del usuario?',
    text: `Se cerrarán todas las sesiones activas de ${userId}.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    confirmButtonText: 'Sí, revocar todas',
    cancelButtonText: 'Cancelar',
  });
  if (result.isConfirmed) {
    try {
      await userService.revokeUserSessions(userId);
      await loadAll();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: handleApiError(err).message });
    }
  }
};

onMounted(loadAll);
</script>
