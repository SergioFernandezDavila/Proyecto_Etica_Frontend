<template>
  <fwb-card class="max-w-lg w-full p-6 shadow-xl border-gray-100 dark:border-gray-700">
    <div class="mb-6 text-center">
      <h1 class="text-3xl font-bold text-primary mb-2">Crear cuenta</h1>
      <p class="text-secondary text-sm">
        Regístrate como cliente interesado para explorar propiedades y agendar visitas
      </p>
    </div>

    <form @submit.prevent="onSubmit" class="space-y-4" novalidate>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <fwb-input
          v-model="firstName"
          label="Nombre *"
          placeholder="Juan"
          :validation-status="errors.firstName ? 'error' : undefined"
        >
          <template v-if="errors.firstName" #validationMessage>{{ errors.firstName }}</template>
        </fwb-input>
        <fwb-input
          v-model="lastName"
          label="Apellido *"
          placeholder="Pérez"
          :validation-status="errors.lastName ? 'error' : undefined"
        >
          <template v-if="errors.lastName" #validationMessage>{{ errors.lastName }}</template>
        </fwb-input>
      </div>

      <fwb-input
        v-model="email"
        label="Correo electrónico *"
        placeholder="juan.perez@correo.com"
        type="email"
        autocomplete="email"
        :validation-status="errors.email ? 'error' : undefined"
      >
        <template v-if="errors.email" #validationMessage>{{ errors.email }}</template>
      </fwb-input>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <fwb-input
          v-model="phone"
          label="Teléfono *"
          placeholder="+591 70000000"
          type="tel"
          autocomplete="tel"
          :validation-status="errors.phone ? 'error' : undefined"
        >
          <template v-if="errors.phone" #validationMessage>{{ errors.phone }}</template>
        </fwb-input>
        <fwb-input
          v-model="birthDate"
          label="Fecha de nacimiento *"
          type="date"
          autocomplete="bday"
          :max="maxBirthDate"
          :validation-status="errors.birthDate ? 'error' : undefined"
        >
          <template v-if="errors.birthDate" #validationMessage>{{ errors.birthDate }}</template>
        </fwb-input>
      </div>

      <fwb-input
        v-model="password"
        label="Contraseña *"
        type="password"
        placeholder="Mínimo 12 caracteres"
        :validation-status="errors.password ? 'error' : undefined"
      >
        <template v-if="errors.password" #validationMessage>{{ errors.password }}</template>
      </fwb-input>

      <div
        class="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 space-y-2"
        aria-live="polite"
      >
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Requisitos de contraseña
          </p>
          <span
            class="text-xs font-medium"
            :class="
              metRequirements === passwordRequirements.length
                ? 'text-green-600 dark:text-green-400'
                : 'text-gray-500 dark:text-gray-400'
            "
          >
            {{ metRequirements }}/{{ passwordRequirements.length }}
          </span>
        </div>
        <div class="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-300"
            :class="strengthBarColor"
            :style="{
              width: `${(metRequirements / passwordRequirements.length) * 100}%`,
            }"
          ></div>
        </div>
        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
          <li
            v-for="req in passwordRequirements"
            :key="req.key"
            class="flex items-center gap-1.5"
            :class="
              req.met
                ? 'text-green-600 dark:text-green-400 font-medium'
                : 'text-gray-500 dark:text-gray-400'
            "
          >
            <IconLucideCheck v-if="req.met" class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <IconLucideCircle v-else class="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
            <span>{{ req.label }}</span>
            <span class="sr-only">{{ req.met ? '(cumplido)' : '(pendiente)' }}</span>
          </li>
        </ul>
      </div>

      <fwb-input
        v-model="confirmPassword"
        label="Confirmar contraseña *"
        type="password"
        placeholder="Repite tu contraseña"
        :validation-status="confirmPasswordError ? 'error' : undefined"
      >
        <template v-if="confirmPasswordError" #validationMessage>
          {{ confirmPasswordError }}
        </template>
      </fwb-input>

      <!-- reCAPTCHA v2 widget (same integration as LoginForm) -->
      <div class="flex justify-center">
        <div ref="recaptchaContainer"></div>
      </div>

      <p
        v-if="recaptchaError"
        role="alert"
        class="text-sm text-center text-red-600 dark:text-red-400"
      >
        {{ recaptchaError }}
      </p>

      <fwb-button
        type="submit"
        class="w-full py-3 text-base font-medium"
        gradient="blue"
        :disabled="loading"
      >
        {{ loading ? 'Registrando...' : 'Crear cuenta' }}
      </fwb-button>
    </form>

    <div class="mt-6 text-center text-sm text-secondary">
      ¿Ya tienes una cuenta?
      <router-link to="/login" class="text-blue-700 hover:underline dark:text-blue-500 font-medium">
        Inicia sesión aquí
      </router-link>
    </div>
  </fwb-card>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue';
  import { useForm } from 'vee-validate';
  import { toTypedSchema } from '@vee-validate/zod';
  import { FwbInput, FwbButton, FwbCard } from 'flowbite-vue';
  import IconLucideCheck from '~icons/lucide/check';
  import IconLucideCircle from '~icons/lucide/circle';
  import {
    registerSchema,
    PASSWORD_MIN_LENGTH,
    PASSWORD_UPPERCASE_REGEX,
    PASSWORD_LOWERCASE_REGEX,
    PASSWORD_DIGIT_REGEX,
    PASSWORD_SPECIAL_CHAR_REGEX,
  } from '@/modules/auth/schemas/authSchema';
  import type { RegisterPayload } from '@/modules/auth';

  defineProps<{
    loading?: boolean;
  }>();

  const emit = defineEmits<{
    (e: 'submit', payload: RegisterPayload): void;
  }>();

  // ---------------------------------------------------------------------------
  // Form (Vee-Validate + Zod)
  // ---------------------------------------------------------------------------
  const { defineField, handleSubmit, errors } = useForm({
    validationSchema: toTypedSchema(registerSchema),
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      birthDate: '',
      password: '',
      confirmPassword: '',
    },
  });

  const [firstName] = defineField('firstName');
  const [lastName] = defineField('lastName');
  const [email] = defineField('email');
  const [phone] = defineField('phone');
  const [birthDate] = defineField('birthDate');
  const [password] = defineField('password');
  const [confirmPassword] = defineField('confirmPassword');

  /** Latest selectable birth date (today minus 18 years), as YYYY-MM-DD. */
  const maxBirthDate = (() => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 18);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  })();

  const passwordRequirements = computed(() => {
    const value = password.value ?? '';
    return [
      {
        key: 'length',
        label: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
        met: value.length >= PASSWORD_MIN_LENGTH,
      },
      {
        key: 'upper',
        label: 'Al menos 1 mayúscula',
        met: PASSWORD_UPPERCASE_REGEX.test(value),
      },
      {
        key: 'lower',
        label: 'Al menos 1 minúscula',
        met: PASSWORD_LOWERCASE_REGEX.test(value),
      },
      {
        key: 'digit',
        label: 'Al menos 1 número',
        met: PASSWORD_DIGIT_REGEX.test(value),
      },
      {
        key: 'special',
        label: 'Al menos 1 símbolo (!@#$%&*-_+=...)',
        met: PASSWORD_SPECIAL_CHAR_REGEX.test(value),
      },
    ];
  });

  const metRequirements = computed(
    () => passwordRequirements.value.filter((req) => req.met).length
  );

  const strengthBarColor = computed(() => {
    const met = metRequirements.value;
    if (met <= 2) return 'bg-red-500';
    if (met <= 4) return 'bg-yellow-400';
    return 'bg-green-500';
  });

  /**
   * Zod's object-level refine (password === confirmPassword) only runs once every
   * other field is valid, so we also surface the mismatch live while typing.
   */
  const confirmPasswordError = computed(() => {
    if (errors.value.confirmPassword) return errors.value.confirmPassword;
    if (confirmPassword.value && confirmPassword.value !== password.value) {
      return 'Las contraseñas no coinciden';
    }
    return undefined;
  });

  // ---------------------------------------------------------------------------
  // reCAPTCHA v2 (explicit render, shares the script loaded by LoginForm)
  // ---------------------------------------------------------------------------
  interface GrecaptchaV2 {
    render: (container: HTMLElement, params: Record<string, unknown>) => number;
    reset: (widgetId?: number) => void;
  }

  type RecaptchaWindow = {
    grecaptcha?: Partial<GrecaptchaV2>;
    onRecaptchaLoaded?: () => void;
  };

  const RECAPTCHA_SCRIPT_ID = 'recaptcha-script';
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;
  const recaptchaWindow = window as unknown as RecaptchaWindow;

  const recaptchaContainer = ref<HTMLElement | null>(null);
  const recaptchaToken = ref('');
  const recaptchaError = ref('');
  let widgetId: number | null = null;

  const loadRecaptchaScript = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (typeof recaptchaWindow.grecaptcha?.render === 'function') {
        resolve();
        return;
      }

      // Chain the global onload callback so a pending LoginForm load is not lost.
      const previousCallback = recaptchaWindow.onRecaptchaLoaded;
      recaptchaWindow.onRecaptchaLoaded = () => {
        previousCallback?.();
        resolve();
      };

      if (!document.getElementById(RECAPTCHA_SCRIPT_ID)) {
        const script = document.createElement('script');
        script.id = RECAPTCHA_SCRIPT_ID;
        script.src =
          'https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoaded&render=explicit';
        script.async = true;
        script.defer = true;
        script.onerror = () => reject(new Error('No se pudo cargar el script de reCAPTCHA'));
        document.head.appendChild(script);
      }
    });

  const resetRecaptcha = () => {
    if (widgetId !== null) {
      recaptchaWindow.grecaptcha?.reset?.(widgetId);
    }
    recaptchaToken.value = '';
  };

  onMounted(async () => {
    if (!siteKey) {
      recaptchaError.value = 'reCAPTCHA no está configurado (falta VITE_RECAPTCHA_SITE_KEY).';
      return;
    }

    try {
      await loadRecaptchaScript();
      const render = recaptchaWindow.grecaptcha?.render;
      if (!recaptchaContainer.value || typeof render !== 'function') return;

      widgetId = render(recaptchaContainer.value, {
        sitekey: siteKey,
        callback: (token: string) => {
          recaptchaToken.value = token;
          recaptchaError.value = '';
        },
        'expired-callback': () => {
          recaptchaToken.value = '';
        },
        'error-callback': () => {
          recaptchaToken.value = '';
          recaptchaError.value = 'Error de conexión con reCAPTCHA. Inténtalo nuevamente.';
        },
      });
    } catch (error) {
      console.error('reCAPTCHA load error:', error);
      recaptchaError.value =
        'No se pudo cargar la verificación de seguridad. Recarga la página e inténtalo nuevamente.';
    }
  });

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------
  const onSubmit = handleSubmit((formValues) => {
    if (!recaptchaToken.value) {
      recaptchaError.value = 'Marca la casilla "No soy un robot" para continuar.';
      return;
    }

    emit('submit', {
      firstName: formValues.firstName,
      lastName: formValues.lastName,
      email: formValues.email,
      phone: formValues.phone,
      birthDate: formValues.birthDate,
      password: formValues.password,
      recaptchaToken: recaptchaToken.value,
    });

    // reCAPTCHA tokens are single-use: reset so a retry requires a fresh check.
    resetRecaptcha();
  });
</script>
