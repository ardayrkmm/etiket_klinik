import type { UseFormSetError } from 'react-hook-form';
import { toast } from 'sonner';

export const extractApiErrorMessage = (
  error: any,
  defaultMessage = 'Terjadi kesalahan pada sistem'
): string => {
  if (error?.response?.data) {
    const data = error.response.data;
    if (data.errors) {
      const firstError = Object.values(data.errors).flat()[0];
      if (typeof firstError === 'string' && firstError.trim() !== '') {
        return firstError;
      }
    }
    if (typeof data.message === 'string' && data.message.trim() !== '') {
      return data.message;
    }
  }
  if (error?.request && !error?.response) {
    return 'Tidak dapat terhubung ke server backend. Pastikan API aktif.';
  }
  return error?.message || defaultMessage;
};

export const handleApiError = (
  error: any,
  setError?: UseFormSetError<any>,
  defaultMessage = 'Terjadi kesalahan pada sistem'
) => {
  if (error?.response) {
    const status = error.response.status;
    const data = error.response.data;

    if (status === 422 && data?.errors && setError) {
      Object.keys(data.errors).forEach((key) => {
        const first = data.errors[key]?.[0];
        if (first) {
          setError(key, { type: 'server', message: first });
        }
      });
      toast.error(extractApiErrorMessage(error, 'Periksa kembali isian formulir Anda.'));
      return;
    }
  }

  toast.error(extractApiErrorMessage(error, defaultMessage));
};
