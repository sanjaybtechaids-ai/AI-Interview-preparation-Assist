import axios, { AxiosError } from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ApiError {
  message: string;
  status?: number;
  isNetworkError: boolean;
}

export function extractApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ detail?: string; message?: string }>;
    if (!axiosErr.response) {
      return {
        message: `Unable to reach the FastAPI server at ${API_BASE_URL}. Please ensure the backend service is running.`,
        isNetworkError: true,
      };
    }
    const detail =
      axiosErr.response.data?.detail ||
      axiosErr.response.data?.message ||
      axiosErr.message;
    return {
      message: detail || 'An unexpected server error occurred.',
      status: axiosErr.response.status,
      isNetworkError: false,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      isNetworkError: false,
    };
  }

  return {
    message: 'An unexpected error occurred.',
    isNetworkError: false,
  };
}
