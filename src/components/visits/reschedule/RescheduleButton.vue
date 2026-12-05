<template>
  <div v-if="isCancelled">
    <FwbButton
      @click="openModal"
      color="blue"
      class="inline-flex items-center gap-2"
    >
      <IconLucideCalendar
        class="w-4 h-4 group-hover:scale-110 transition-transform"
      />
      {{ t('rescheduleVisit.submit') }}
    </FwbButton>

    <RescheduleModal
      v-model="modalVisible"
      :visit="visit"
      @rescheduled="handleRescheduled"
    />

    <AppToast
      :show="toastVisible"
      :message="t('rescheduleVisit.successMessage')"
      type="success"
      @close="toastVisible = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import RescheduleModal from './RescheduleModal.vue';
import type { Visit, RescheduleResponse } from '@/types/reschedule';
import { FwbButton } from 'flowbite-vue';
import { useI18n } from 'vue-i18n';
import IconLucideCalendar from '~icons/lucide/calendar';
import AppToast from '@/components/ui/AppToast.vue';

const { t } = useI18n();

const props = defineProps<{
  visit: Visit;
}>();

const emit = defineEmits<{
  (e: 'rescheduled', response: RescheduleResponse): void;
}>();

const isCancelled = computed(() => props.visit.status === 'CANCELLED');

const modalVisible = ref(false);
const toastVisible = ref(false);

function openModal() {
  modalVisible.value = true;
}

function handleRescheduled(response: RescheduleResponse) {
  showToast();
  emit('rescheduled', response);
}

function showToast() {
  toastVisible.value = true;
  setTimeout(() => (toastVisible.value = false), 4000);
}
</script>

<style scoped></style>
