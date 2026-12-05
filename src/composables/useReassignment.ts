import { ref, computed } from 'vue';
import reassignmentService from '@/services/reassignmentService';
import type {
  ReassignmentSolicitation,
  AvailableAgent,
  ReassignmentRequest,
  ReassignmentResponseRequest,
} from '@/types/reassignment';
import type { AxiosError } from 'axios';
import i18n from '@/locales/i18n';

const { t } = i18n.global;

interface ApiErrorResponse {
  error?: string;
  message?: string;
  detail?: string;
}

export function useReassignment() {
  const receivedRequests = ref<ReassignmentSolicitation[]>([]);
  const availableAgents = ref<AvailableAgent[]>([]);
  const pendingCount = ref<number>(0);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const hasPending = computed(() => pendingCount.value > 0);

  async function loadReceivedRequests() {
    loading.value = true;
    error.value = null;
    try {
      receivedRequests.value = await reassignmentService.getReceivedRequests();
    } catch (e: unknown) {
      const axiosError = e as AxiosError<ApiErrorResponse>;
      error.value =
        axiosError?.response?.data?.error ?? t('reassignment.loadError');
    } finally {
      loading.value = false;
    }
  }

  async function loadPendingCount() {
    try {
      pendingCount.value = await reassignmentService.getPendingCount();
    } catch {
      pendingCount.value = 0;
    }
  }

  async function loadAvailableAgents() {
    loading.value = true;
    error.value = null;
    try {
      availableAgents.value = await reassignmentService.getAvailableAgents();
    } catch (e: unknown) {
      const axiosError = e as AxiosError<ApiErrorResponse>;
      error.value =
        axiosError?.response?.data?.error ?? t('reassignment.loadAgentsError');
    } finally {
      loading.value = false;
    }
  }

  async function requestReassignment(
    visitId: string,
    payload: ReassignmentRequest
  ): Promise<ReassignmentSolicitation | null> {
    loading.value = true;
    error.value = null;
    try {
      return await reassignmentService.requestReassignment(visitId, payload);
    } catch (e: unknown) {
      const axiosError = e as AxiosError<ApiErrorResponse>;
      error.value =
        axiosError?.response?.data?.error ?? t('reassignment.submitError');
      return null;
    } finally {
      loading.value = false;
    }
  }

  async function respondToRequest(
    requestId: string,
    payload: ReassignmentResponseRequest
  ): Promise<boolean> {
    loading.value = true;
    error.value = null;
    try {
      await reassignmentService.respondToRequest(requestId, payload);
      receivedRequests.value = receivedRequests.value.filter(
        (r) => r.id !== requestId
      );
      pendingCount.value = Math.max(0, pendingCount.value - 1);
      return true;
    } catch (e: unknown) {
      const axiosError = e as AxiosError<ApiErrorResponse>;
      error.value =
        axiosError?.response?.data?.error ?? t('reassignment.respondError');
      return false;
    } finally {
      loading.value = false;
    }
  }

  return {
    receivedRequests,
    availableAgents,
    pendingCount,
    hasPending,
    loading,
    error,
    loadReceivedRequests,
    loadPendingCount,
    loadAvailableAgents,
    requestReassignment,
    respondToRequest,
  };
}
