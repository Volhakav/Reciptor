import axios from 'axios';

interface ApiErrorBody {
  message?: string | string[];
}

/**
 * Extracts a user-facing message from an unknown error thrown by Axios/fetch.
 * Keeps `catch` blocks typed as `unknown` instead of `any`.
 */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) {
      const joined = message.filter(Boolean).join(', ');
      if (joined) return joined;
    }
    if (typeof message === 'string' && message.trim()) return message;
  }

  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
};
