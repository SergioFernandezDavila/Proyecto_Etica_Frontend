<template>
  <div
    class="bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-purple-50/70 dark:from-gray-800/80 dark:via-gray-800/60 dark:to-gray-800/80 rounded-2xl p-5 border border-blue-100/80 dark:border-gray-700 shadow-xs"
  >
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-2">
        <IconLucideBookOpen class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        <h2 class="text-base font-semibold text-gray-900 dark:text-white">
          Fundamentos Teóricos de Control de Acceso
        </h2>
      </div>
      <span class="text-xs text-gray-500 dark:text-gray-400">
        Asignación requerida por módulo y rol
      </span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- MAC Card -->
      <div
        class="p-3.5 bg-white/90 dark:bg-gray-800/90 rounded-xl border border-purple-200/80 dark:border-purple-900/40 shadow-xs"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span
            class="inline-flex items-center px-2 py-0.5 text-xs font-bold rounded-md bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300"
          >
            MAC
          </span>
          <span class="text-xs font-medium text-purple-700 dark:text-purple-300">
            Función / Área general
          </span>
        </div>
        <p class="text-xs font-medium text-gray-800 dark:text-gray-200">Mandatory Access Control</p>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Gobernanza central e irrestricta según el área funcional del usuario (ej. Administración
          general).
        </p>
      </div>

      <!-- RBAC Card -->
      <div
        class="p-3.5 bg-white/90 dark:bg-gray-800/90 rounded-xl border border-blue-200/80 dark:border-blue-900/40 shadow-xs"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span
            class="inline-flex items-center px-2 py-0.5 text-xs font-bold rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300"
          >
            RBAC
          </span>
          <span class="text-xs font-medium text-blue-700 dark:text-blue-300">
            Segregación / Restricción de funciones
          </span>
        </div>
        <p class="text-xs font-medium text-gray-800 dark:text-gray-200">
          Role-Based Access Control
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Permisos estrictamente delimitados por el perfil y segregación operativa de funciones (ej.
          Agentes, Propietarios).
        </p>
      </div>

      <!-- DAC Card -->
      <div
        class="p-3.5 bg-white/90 dark:bg-gray-800/90 rounded-xl border border-amber-200/80 dark:border-amber-900/40 shadow-xs"
      >
        <div class="flex items-center justify-between mb-1.5">
          <span
            class="inline-flex items-center px-2 py-0.5 text-xs font-bold rounded-md bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
          >
            DAC
          </span>
          <span class="text-xs font-medium text-amber-700 dark:text-amber-300">
            Temporal / Puntual
          </span>
        </div>
        <p class="text-xs font-medium text-gray-800 dark:text-gray-200">
          Discretionary Access Control
        </p>
        <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Asignación discrecional conferida para contingencias, delegación temporal o accesos
          puntuales específicos.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import IconLucideBookOpen from '~icons/lucide/book-open';
</script>

<style scoped>
  .shadow-xs {
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  }
</style>
