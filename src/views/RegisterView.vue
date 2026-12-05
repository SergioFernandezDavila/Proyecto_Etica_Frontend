<template>
  <div class="min-h-screen flex items-center justify-center p-4 relative">
    <div class="absolute top-4 right-4">
      <theme-toggle />
    </div>

    <div
      v-if="errorMessage"
      class="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg"
    >
      {{ errorMessage }}
    </div>

    <register-form :loading="loading" @submit="handleRegister" />
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';
  import Swal from 'sweetalert2';
  import { authService, type RegisterPayload } from '@/modules/auth';
  import RegisterForm from '@/components/auth/RegisterForm.vue';
  import ThemeToggle from '@/components/ThemeToggle.vue';
  import { handleApiError } from '@/api/errorHandler';

  const router = useRouter();
  const loading = ref(false);
  const errorMessage = ref('');

  const handleRegister = async (payload: RegisterPayload) => {
    if (loading.value) return;
    loading.value = true;
    errorMessage.value = '';

    try {
      await authService.register(payload);

      await Swal.fire({
        icon: 'success',
        title: '¡Registro exitoso!',
        html: `Tu cuenta fue creada para <b>${escapeHtml(payload.email)}</b>.<br/>Te enviamos un correo de bienvenida. Ya puedes iniciar sesión con tu correo y contraseña.`,
        confirmButtonText: 'Ir al inicio de sesión',
        allowOutsideClick: false,
      });

      router.push({ name: 'Login' });
    } catch (error: unknown) {
      console.error('Register error:', error);
      const appError = handleApiError(error);
      errorMessage.value =
        appError.message ||
        'No se pudo completar el registro. Verifica tus datos e intenta nuevamente.';
      setTimeout(() => {
        errorMessage.value = '';
      }, 6000);
    } finally {
      loading.value = false;
    }
  };

  function escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
</script>
