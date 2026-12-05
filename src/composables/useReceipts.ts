import { ref } from 'vue';
import receiptService from '@/services/receiptService';
import type { Receipt, ReceiptUploadPayload } from '@/types/receipt';
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  ALLOWED_TYPE_LABELS,
} from '@/types/receipt';
import i18n from '@/locales/i18n';

const { t } = i18n.global;

export function useReceipts(operationId: string) {
  const receipts = ref<Receipt[]>([]);
  const loading = ref(false);
  const uploading = ref(false);
  const uploadProgress = ref(0);
  const error = ref<string | null>(null);
  const uploadError = ref<string | null>(null);

  async function loadReceipts() {
    loading.value = true;
    error.value = null;
    try {
      receipts.value = await receiptService.listReceipts(operationId);
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { error?: string } } };
      error.value = errorObj?.response?.data?.error ?? t('receipts.loadError');
    } finally {
      loading.value = false;
    }
  }

  async function attachReceipt(
    file: File,
    payload: ReceiptUploadPayload
  ): Promise<boolean> {
    uploadError.value = null;

    const validationError = validateFile(file);
    if (validationError) {
      uploadError.value = validationError;
      return false;
    }

    uploading.value = true;
    uploadProgress.value = 0;

    try {
      const newReceipt = await receiptService.attachReceipt(
        operationId,
        file,
        payload,
        (percent) => {
          uploadProgress.value = percent;
        }
      );
      receipts.value = [newReceipt, ...receipts.value];
      return true;
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { error?: string } } };
      uploadError.value =
        errorObj?.response?.data?.error ?? t('receipts.uploadError');
      return false;
    } finally {
      uploading.value = false;
      uploadProgress.value = 0;
    }
  }

  async function deleteReceipt(receiptId: string): Promise<boolean> {
    error.value = null;
    try {
      await receiptService.deleteReceipt(operationId, receiptId);
      receipts.value = receipts.value.filter((r) => r.id !== receiptId);
      return true;
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { error?: string } } };
      error.value =
        errorObj?.response?.data?.error ?? t('receipts.deleteError');
      return false;
    }
  }

  function validateFile(file: File): string | null {
    if (
      !ALLOWED_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_MIME_TYPES)[number]
      )
    ) {
      return t('receiptUploader.invalidFileFormat', {
        formats: ALLOWED_TYPE_LABELS,
      });
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      return t('receiptUploader.fileTooLarge', { size: mb });
    }
    return null;
  }

  return {
    receipts,
    loading,
    uploading,
    uploadProgress,
    error,
    uploadError,
    loadReceipts,
    attachReceipt,
    deleteReceipt,
    validateFile,
  };
}
