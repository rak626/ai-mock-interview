'use client';

import { useState, useCallback, useEffect } from 'react';
import { APIError, NetworkError, isAPIError, isNetworkError } from '~/lib/utils/errors';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export interface UseErrorHandlerReturn {
  error: Error | null;
  toasts: Toast[];
  handleError: (error: unknown) => void;
  clearError: () => void;
  showToast: (type: ToastType, message: string, duration?: number) => void;
  dismissToast: (id: string) => void;
  isAPIError: (error: unknown) => error is APIError;
  isNetworkError: (error: unknown) => error is NetworkError;
}

export function useErrorHandler(): UseErrorHandlerReturn {
  const [error, setError] = useState<Error | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const showToast = useCallback((type: ToastType, message: string, duration = 5000) => {
    const id = crypto.randomUUID();
    const toast: Toast = { id, type, message, duration };

    setToasts((prev) => [...prev, toast]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleError = useCallback((error: unknown) => {
    let errorMessage: string;

    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else {
      errorMessage = 'An unexpected error occurred';
    }

    if (isAPIError(error)) {
      errorMessage = error.message;
    } else if (error instanceof NetworkError) {
      errorMessage = 'Network error. Please check your connection.';
    }

    setError(new Error(errorMessage));
    showToast('error', errorMessage);

    console.error('Error:', error);
  }, [showToast]);

  return {
    error,
    toasts,
    handleError,
    clearError,
    showToast,
    dismissToast,
    isAPIError,
    isNetworkError,
  };
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((type: ToastType, message: string, duration = 5000) => {
    const id = crypto.randomUUID();
    const toast: Toast = { id, type, message, duration };

    setToasts((prev) => [...prev, toast]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, showToast, dismissToast };
}
