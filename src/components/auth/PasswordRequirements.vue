<template>
  <div class="mt-3 space-y-3">
    <!-- Strength Meter Bar -->
    <div class="space-y-1.5">
      <div class="flex justify-between items-center px-0.5">
        <span class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
          Seguridad de contraseña
        </span>
        <span 
          class="text-[10px] font-bold uppercase tracking-wider transition-colors duration-300"
          :class="strengthColorText"
        >
          {{ strengthLabel }}
        </span>
      </div>
      <div class="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex gap-0.5">
        <div 
          v-for="i in 4" 
          :key="i"
          class="h-full transition-all duration-500 ease-out rounded-full"
          :class="[
            i <= strengthLevel ? strengthColorBg : 'bg-transparent',
            { 'flex-1': true }
          ]"
        ></div>
      </div>
    </div>

    <!-- Requirements List -->
    <div class="grid grid-cols-1 gap-y-1.5">
      <div
        v-for="(req, index) in requirements"
        :key="index"
        class="flex items-center text-[11px] transition-all duration-300"
        :class="req.met ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-gray-400 dark:text-gray-500'"
      >
        <div class="mr-2 flex-shrink-0">
          <div
            v-if="req.met"
            class="w-3.5 h-3.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center"
          >
            <svg
              class="w-2 h-2 text-emerald-600 dark:text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="4"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <div
            v-else
            class="w-3.5 h-3.5 rounded-full border border-gray-300 dark:border-gray-600 flex items-center justify-center"
          >
            <div class="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
          </div>
        </div>
        <span class="leading-none">{{ req.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  const props = defineProps<{
    password: string;
  }>();

  const { t } = useI18n();

  const requirements = computed(() => {
    const p = (props.password || '').toString();
    return [
      {
        label: t('auth.requirements.minLength'),
        met: p.length >= 12,
      },
      {
        label: t('auth.requirements.uppercase'),
        met: /[A-Z]/.test(p),
      },
      {
        label: t('auth.requirements.lowercase'),
        met: /[a-z]/.test(p),
      },
      {
        label: t('auth.requirements.number'),
        met: /[0-9]/.test(p),
      },
      {
        label: t('auth.requirements.special'),
        met: /[!@#$%^&*()\-_=+[\]{}|;:,.<>?]/.test(p),
      },
    ];
  });

  const metCount = computed(() => requirements.value.filter((r) => r.met).length);

  const strengthLevel = computed(() => {
    if (metCount.value === 0) return 0;
    if (metCount.value <= 2) return 1;
    if (metCount.value <= 3) return 2;
    if (metCount.value <= 4) return 3;
    return 4;
  });

  const strengthLabel = computed(() => {
    if (metCount.value === 0) return 'Muy Débil';
    if (metCount.value <= 2) return 'Débil';
    if (metCount.value <= 3) return 'Media';
    if (metCount.value <= 4) return 'Fuerte';
    return 'Muy Fuerte';
  });

  const strengthColorText = computed(() => {
    if (strengthLevel.value === 0) return 'text-gray-400';
    if (strengthLevel.value === 1) return 'text-red-500';
    if (strengthLevel.value === 2) return 'text-orange-500';
    if (strengthLevel.value === 3) return 'text-yellow-500';
    return 'text-emerald-500';
  });

  const strengthColorBg = computed(() => {
    if (strengthLevel.value === 0) return 'bg-gray-200';
    if (strengthLevel.value === 1) return 'bg-red-500';
    if (strengthLevel.value === 2) return 'bg-orange-500';
    if (strengthLevel.value === 3) return 'bg-yellow-500';
    return 'bg-emerald-500';
  });
</script>
