<template>
  <div class="space-y-6">
    <!-- Filter Card -->
    <div class="app-card p-4">
      <div class="grid grid-cols-1 md:grid-cols-6 gap-4">
        <!-- Role Code Filter -->
        <div class="flex flex-col">
          <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
            Código de Rol
          </label>
          <div class="relative">
            <div
              class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400"
            >
              <IconLucideShield class="w-4 h-4" />
            </div>
            <input
              v-model="filters.roleCode"
              type="text"
              placeholder="Ej. ADMIN, SEGURIDAD..."
              class="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block pl-9 p-2.5 uppercase"
              @keyup.enter="resetAndLoad"
            />
          </div>
        </div>

        <!-- Action Selector -->
        <div class="flex flex-col">
          <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
            Tipo de Acción
          </label>
          <select
            v-model="filters.action"
            class="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
          >
            <option value="">Todas las acciones</option>
            <option value="ROLE_CREATE">ROLE_CREATE (Creación de Rol)</option>
            <option value="ROLE_UPDATE">ROLE_UPDATE (Actualización de Rol)</option>
            <option value="ROLE_DELETE">ROLE_DELETE (Eliminación de Rol)</option>
            <option value="ROLE_MATRIX_UPDATE">ROLE_MATRIX_UPDATE (Actualización de Matriz)</option>
            <option value="ROLE_PERMISSION_ASSIGN">ROLE_PERMISSION_ASSIGN (Asignación de Permiso)</option>
            <option value="ROLE_PERMISSION_REVOKE">ROLE_PERMISSION_REVOKE (Revocación de Permiso)</option>
          </select>
        </div>

        <!-- Status Selector -->
        <div class="flex flex-col">
          <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
            Estado
          </label>
          <select
            v-model="filters.status"
            class="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
          >
            <option value="">Todos los Estados</option>
            <option value="SUCCESS">SUCCESS (Exitoso)</option>
            <option value="FAILURE">FAILURE (Fallido)</option>
          </select>
        </div>

        <!-- Category Selector -->
        <div class="flex flex-col">
          <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
            Categoría
          </label>
          <select
            v-model="filters.category"
            class="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
          >
            <option value="">Todas</option>
            <option value="SECURITY">Seguridad</option>
            <option value="APPLICATION">Aplicación</option>
          </select>
        </div>

        <!-- Date Range: From & To -->
        <div class="grid grid-cols-2 gap-2 md:col-span-2">
          <div>
            <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Desde
            </label>
            <input
              v-model="filters.from"
              type="date"
              class="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Hasta
            </label>
            <input
              v-model="filters.to"
              type="date"
              class="w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
            />
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-wrap items-center justify-between gap-3 mt-4">
        <div class="flex gap-3">
          <fwb-button @click="resetAndLoad" gradient="blue" size="sm">
            <div class="flex items-center gap-2">
              <IconLucideSearch class="w-4 h-4" />
              <span>Filtrar</span>
            </div>
          </fwb-button>
          <fwb-button @click="clearFilters" color="alternative" size="sm">Limpiar filtros</fwb-button>
        </div>

        <div class="flex flex-wrap gap-2">
          <fwb-button
            @click="handleVerifyIntegrity"
            :disabled="verifying"
            color="purple"
            size="sm"
          >
            <div class="flex items-center gap-1.5">
              <IconLucideShieldCheck class="w-4 h-4" />
              <span>{{ verifying ? 'Verificando...' : 'Verificar Integridad HMAC' }}</span>
            </div>
          </fwb-button>

          <fwb-button
            @click="handleExportCsv"
            :disabled="exporting"
            color="green"
            size="sm"
          >
            <div class="flex items-center gap-1.5">
              <IconLucideDownload class="w-4 h-4" />
              <span>{{ exporting ? 'Exportando...' : 'Exportar CSV' }}</span>
            </div>
          </fwb-button>

          <fwb-button @click="toggleAlerts" color="alternative" size="sm">
            <div class="flex items-center gap-1.5">
              <IconLucideAlertTriangle class="w-4 h-4 text-amber-500" />
              <span>{{ showAlerts ? 'Ocultar Alertas' : 'Alertas de Seguridad' }}</span>
            </div>
          </fwb-button>
        </div>
      </div>
    </div>

    <!-- Integrity Verification Result Banner -->
    <div
      v-if="integrityResult"
      class="p-4 rounded-xl border flex flex-col gap-2"
      :class="
        integrityResult.valid
          ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300'
          : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300'
      "
    >
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 font-semibold text-sm">
          <IconLucideCheckCircle v-if="integrityResult.valid" class="w-5 h-5" />
          <IconLucideAlertTriangle v-else class="w-5 h-5" />
          <span>{{ integrityResult.message }}</span>
        </div>
        <button @click="integrityResult = null" class="text-xs underline cursor-pointer">
          Cerrar
        </button>
      </div>
      <p class="text-xs opacity-80">
        Verificados {{ integrityResult.verifiedRecords }} de {{ integrityResult.totalRecords }}
        registros ({{ formatDateTime(integrityResult.verifiedAt) }}).
      </p>
      <ul v-if="integrityResult.issues?.length" class="text-xs list-disc pl-5 space-y-1 mt-1">
        <li v-for="issue in integrityResult.issues" :key="issue.auditLogId">
          #{{ issue.sequenceNumber ?? '?' }} ({{ issue.auditLogId }}): {{ issue.reason }}
        </li>
      </ul>
    </div>

    <!-- Security Alerts Panel -->
    <div v-if="showAlerts" class="app-card p-4 space-y-3 border border-amber-200 dark:border-amber-800">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-bold flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <IconLucideAlertTriangle class="w-4 h-4" />
          Alertas de Seguridad Recientes
        </h3>
        <button @click="loadAlerts" class="text-xs text-blue-600 hover:underline cursor-pointer">
          Actualizar
        </button>
      </div>
      <div v-if="loadingAlerts" class="text-xs text-gray-500">Cargando alertas...</div>
      <div v-else-if="alerts.length === 0" class="text-xs text-gray-500">
        No se registraron alertas de seguridad en control de acceso.
      </div>
      <div v-else class="space-y-2 max-h-64 overflow-y-auto">
        <div
          v-for="alert in alerts"
          :key="alert.id"
          class="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 flex flex-col gap-1"
        >
          <div class="flex items-center justify-between gap-2">
            <span
              class="px-2 py-0.5 rounded text-[10px] font-black uppercase"
              :class="
                alert.severity === 'CRITICAL'
                  ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
              "
            >
              {{ alert.severity }} · {{ alert.alertType }}
            </span>
            <span class="text-[11px] font-mono text-gray-400">
              {{ formatDateTime(alert.createdAt) }}
            </span>
          </div>
          <p class="text-xs text-gray-700 dark:text-gray-300">{{ alert.message }}</p>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-20">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"
      ></div>
      <p class="mt-2 text-gray-500 text-sm">
        Cargando registros de auditoría de control de acceso...
      </p>
    </div>

    <!-- Table of Audit Logs -->
    <div v-else-if="logs.length > 0" class="overflow-x-auto">
      <fwb-table hoverable class="min-w-full">
        <fwb-table-head>
          <fwb-table-head-cell class="w-44">Fecha y Hora</fwb-table-head-cell>
          <fwb-table-head-cell>Acción</fwb-table-head-cell>
          <fwb-table-head-cell>Estado</fwb-table-head-cell>
          <fwb-table-head-cell>Rol Afectado</fwb-table-head-cell>
          <fwb-table-head-cell>Responsable</fwb-table-head-cell>
          <fwb-table-head-cell>IP Cliente</fwb-table-head-cell>
          <fwb-table-head-cell>Detalle</fwb-table-head-cell>
          <fwb-table-head-cell>
            <span class="sr-only">Acciones</span>
          </fwb-table-head-cell>
        </fwb-table-head>
        <fwb-table-body>
          <fwb-table-row v-for="log in logs" :key="log.id" class="group">
            <!-- DateTime -->
            <fwb-table-cell
              class="whitespace-nowrap text-[11px] font-mono text-gray-500 dark:text-gray-400"
            >
              {{ formatDateTime(log.timestamp) }}
            </fwb-table-cell>

            <!-- Action Badge -->
            <fwb-table-cell>
              <span
                :class="getActionBadgeClass(log.action)"
                class="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter shadow-xs"
              >
                {{ getActionLabel(log.action) }}
              </span>
            </fwb-table-cell>

            <!-- Status Badge -->
            <fwb-table-cell>
              <span
                :class="
                  log.status === 'FAILURE'
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                    : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                "
                class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
              >
                {{ log.status || 'SUCCESS' }}
              </span>
            </fwb-table-cell>

            <!-- Role Affected -->
            <fwb-table-cell>
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-xs text-gray-900 dark:text-white">
                  {{ log.roleCode }}
                </span>
                <span
                  v-if="log.roleId && log.roleId !== 'N/A'"
                  class="text-[10px] text-gray-400 font-mono"
                >
                  ({{ log.roleId }})
                </span>
              </div>
            </fwb-table-cell>

            <!-- Responsible User -->
            <fwb-table-cell>
              <div class="flex flex-col">
                <span class="text-xs font-bold text-gray-700 dark:text-gray-200">
                  {{ log.performedByName || log.performedByEmail || log.performedBy }}
                </span>
                <span
                  v-if="log.performedByEmail && log.performedByEmail !== log.performedByName"
                  class="text-[10px] text-gray-400"
                >
                  {{ log.performedByEmail }}
                </span>
              </div>
            </fwb-table-cell>

            <!-- Client IP -->
            <fwb-table-cell
              class="whitespace-nowrap text-[11px] font-mono text-gray-500 dark:text-gray-400"
            >
              {{ log.ipAddress || '--' }}
            </fwb-table-cell>

            <!-- Details Preview -->
            <fwb-table-cell>
              <p
                class="text-xs text-gray-600 dark:text-gray-400 max-w-xs truncate"
                :title="log.details"
              >
                {{ log.details || '--' }}
              </p>
            </fwb-table-cell>

            <!-- View Modal Action -->
            <fwb-table-cell class="text-right">
              <button
                @click="openModal(log)"
                class="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors cursor-pointer"
                title="Ver detalle del registro"
              >
                <IconLucideEye class="w-4 h-4" />
              </button>
            </fwb-table-cell>
          </fwb-table-row>
        </fwb-table-body>
      </fwb-table>

      <!-- Pagination Component -->
      <Pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total-pages="totalPages"
        :total="totalLogs"
        @change="fetchLogs"
      />
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="text-center py-16 app-card border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl"
    >
      <div
        class="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3"
      >
        <IconLucideShieldCheck class="w-6 h-6" />
      </div>
      <h3 class="text-base font-bold text-gray-900 dark:text-white">
        No se encontraron registros de auditoría
      </h3>
      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
        Las operaciones de creación, edición, eliminación de roles y cambios en la matriz quedarán
        registradas automáticamente aquí.
      </p>
    </div>

    <!-- Details Modal -->
    <fwb-modal v-if="selectedLog" @close="selectedLog = null" size="xl">
      <template #header>
        <div class="flex items-center gap-3">
          <div :class="getActionBadgeClass(selectedLog.action)" class="p-2 rounded-lg shadow-xs">
            <IconLucideShieldCheck class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-lg font-bold dark:text-white leading-tight">
              {{ getActionLabel(selectedLog.action) }}
            </h3>
            <p class="text-xs text-gray-500 font-mono mt-0.5">
              {{ formatDateTime(selectedLog.timestamp) }}
            </p>
          </div>
        </div>
      </template>

      <template #body>
        <div class="space-y-6">
          <!-- Metadata Cards Grid -->
          <div
            class="grid grid-cols-1 md:grid-cols-2 gap-4 app-card p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50"
          >
            <!-- User -->
            <div class="space-y-1">
              <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Usuario Responsable
              </span>
              <div class="flex items-center gap-2 mt-1">
                <div
                  class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold"
                >
                  {{
                    (selectedLog.performedByName || selectedLog.performedByEmail || 'S')
                      .charAt(0)
                      .toUpperCase()
                  }}
                </div>
                <div>
                  <p class="text-sm font-bold dark:text-white">
                    {{ selectedLog.performedByName || selectedLog.performedBy }}
                  </p>
                  <p class="text-[11px] text-gray-500 dark:text-gray-400">
                    {{ selectedLog.performedByEmail || '--' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Role Details -->
            <div class="space-y-1">
              <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Rol / Objeto Afectado
              </span>
              <div class="mt-1">
                <p class="text-sm font-bold text-blue-600 dark:text-blue-400">
                  {{ selectedLog.roleCode }}
                </p>
                <p class="text-[11px] text-gray-500 dark:text-gray-400 font-mono">
                  ID: {{ selectedLog.roleId }}
                </p>
              </div>
            </div>

            <!-- Client IP -->
            <div class="space-y-1">
              <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Dirección IP de Origen
              </span>
              <p class="text-xs font-mono font-semibold text-gray-800 dark:text-gray-200 mt-1">
                {{ selectedLog.ipAddress || 'UNKNOWN' }}
              </p>
            </div>

            <!-- Action Code -->
            <div class="space-y-1">
              <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Código de Operación y Estado
              </span>
              <div class="flex items-center gap-2 mt-1">
                <p class="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                  {{ selectedLog.action }}
                </p>
                <span
                  :class="
                    selectedLog.status === 'FAILURE'
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  "
                  class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase"
                >
                  {{ selectedLog.status || 'SUCCESS' }}
                </span>
              </div>
            </div>
          </div>

          <!-- HMAC-SHA256 Integrity Metadata -->
          <div
            v-if="selectedLog.hash || selectedLog.sequenceNumber"
            class="app-card p-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/40 dark:bg-gray-800/40 space-y-1.5 text-[11px] font-mono"
          >
            <div class="text-[10px] font-sans font-black text-gray-400 uppercase tracking-widest">
              Integridad Criptográfica (HMAC-SHA256)
            </div>
            <p class="text-gray-600 dark:text-gray-300">
              Secuencia: #{{ selectedLog.sequenceNumber ?? '--' }}
            </p>
            <p class="text-gray-500 dark:text-gray-400 break-all">
              Hash Previo: {{ selectedLog.previousHash || '--' }}
            </p>
            <p class="text-blue-600 dark:text-blue-400 break-all">
              Hash Actual: {{ selectedLog.hash || '--' }}
            </p>
          </div>

          <!-- Description / Details -->
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
              <span class="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Detalles del Evento
              </span>
              <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
            </div>
            <div
              class="app-card p-4 rounded-xl text-sm text-gray-700 dark:text-gray-300 leading-relaxed border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-2xs"
            >
              {{ selectedLog.details || 'Sin detalles adicionales.' }}
            </div>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex justify-end">
          <fwb-button @click="selectedLog = null" color="alternative" size="sm">Cerrar</fwb-button>
        </div>
      </template>
    </fwb-modal>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue';
  import {
    accessControlService,
    type AccessControlAuditLog,
    type AccessControlAuditFilters,
    type AuditIntegrityResponse,
    type SecurityAlert,
  } from '@/services/accessControlService';
  import Pagination from '@/components/ui/Pagination.vue';
  import { formatDateTime } from '@/utils/dateTime';
  import {
    FwbTable,
    FwbTableHead,
    FwbTableHeadCell,
    FwbTableBody,
    FwbTableRow,
    FwbTableCell,
    FwbButton,
    FwbModal,
  } from 'flowbite-vue';
  import IconLucideSearch from '~icons/lucide/search';
  import IconLucideEye from '~icons/lucide/eye';
  import IconLucideShield from '~icons/lucide/shield';
  import IconLucideShieldCheck from '~icons/lucide/shield-check';
  import IconLucideDownload from '~icons/lucide/download';
  import IconLucideAlertTriangle from '~icons/lucide/alert-triangle';
  import IconLucideCheckCircle from '~icons/lucide/check-circle';
  import { handleApiError } from '@/api/errorHandler';

  const logs = ref<AccessControlAuditLog[]>([]);
  const loading = ref(false);
  const verifying = ref(false);
  const exporting = ref(false);
  const integrityResult = ref<AuditIntegrityResponse | null>(null);
  const showAlerts = ref(false);
  const loadingAlerts = ref(false);
  const alerts = ref<SecurityAlert[]>([]);
  const selectedLog = ref<AccessControlAuditLog | null>(null);
  const currentPage = ref(0);
  const pageSize = ref(10);
  const totalPages = ref(0);
  const totalLogs = ref(0);

  const filters = ref({
    roleCode: '',
    action: '',
    status: '',
    category: '',
    from: '',
    to: '',
  });

  const getActionLabel = (action: string): string => {
    switch (action) {
      case 'ROLE_CREATE':
        return 'Creación de Rol';
      case 'ROLE_UPDATE':
        return 'Actualización de Rol';
      case 'ROLE_DELETE':
        return 'Eliminación de Rol';
      case 'ROLE_MATRIX_UPDATE':
        return 'Actualización de Matriz';
      case 'ROLE_PERMISSION_ASSIGN':
        return 'Asignación de Permiso';
      case 'ROLE_PERMISSION_REVOKE':
        return 'Revocación de Permiso';
      default:
        return action;
    }
  };

  const getActionBadgeClass = (action: string): string => {
    switch (action) {
      case 'ROLE_CREATE':
        return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
      case 'ROLE_UPDATE':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
      case 'ROLE_DELETE':
        return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
      case 'ROLE_MATRIX_UPDATE':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const buildFilterParams = (withPagination = true): AccessControlAuditFilters => {
    const queryFilters: AccessControlAuditFilters = {};
    if (withPagination) {
      queryFilters.page = currentPage.value;
      queryFilters.pageSize = pageSize.value;
    }
    if (filters.value.roleCode.trim()) {
      queryFilters.roleCode = filters.value.roleCode.trim().toUpperCase();
    }
    if (filters.value.action) {
      queryFilters.action = filters.value.action;
    }
    if (filters.value.status) {
      queryFilters.status = filters.value.status;
    }
    if (filters.value.category) {
      queryFilters.category = filters.value.category;
    }
    if (filters.value.from) {
      queryFilters.from = new Date(filters.value.from + 'T00:00:00Z').toISOString();
    }
    if (filters.value.to) {
      queryFilters.to = new Date(filters.value.to + 'T23:59:59Z').toISOString();
    }
    return queryFilters;
  };

  const fetchLogs = async () => {
    loading.value = true;
    try {
      const res = await accessControlService.getAuditLogs(buildFilterParams(true));
      if (res.data) {
        logs.value = res.data;
      } else {
        logs.value = [];
      }

      if (res.meta) {
        totalLogs.value = res.meta.total ?? 0;
        totalPages.value = Math.ceil(totalLogs.value / pageSize.value);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      loading.value = false;
    }
  };

  const handleVerifyIntegrity = async () => {
    verifying.value = true;
    try {
      const res = await accessControlService.verifyAuditIntegrity();
      integrityResult.value = res.data;
    } catch (error) {
      handleApiError(error);
    } finally {
      verifying.value = false;
    }
  };

  const handleExportCsv = async () => {
    exporting.value = true;
    try {
      const blob = await accessControlService.exportAuditCsv(buildFilterParams(false));
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'access-control-audit-logs.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      handleApiError(error);
    } finally {
      exporting.value = false;
    }
  };

  const loadAlerts = async () => {
    loadingAlerts.value = true;
    try {
      const res = await accessControlService.getSecurityAlerts(0, 20);
      alerts.value = res.data || [];
    } catch (error) {
      handleApiError(error);
    } finally {
      loadingAlerts.value = false;
    }
  };

  const toggleAlerts = () => {
    showAlerts.value = !showAlerts.value;
    if (showAlerts.value && alerts.value.length === 0) {
      loadAlerts();
    }
  };

  const resetAndLoad = () => {
    currentPage.value = 0;
    fetchLogs();
  };

  const clearFilters = () => {
    filters.value = {
      roleCode: '',
      action: '',
      status: '',
      category: '',
      from: '',
      to: '',
    };
    resetAndLoad();
  };

  const openModal = (log: AccessControlAuditLog) => {
    selectedLog.value = log;
  };

  onMounted(fetchLogs);
</script>
