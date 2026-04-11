'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { ToastContainer, type ToastItem, type ToastType } from '~/components/ui/Toast';
import { ErrorBoundary as DefaultErrorBoundary } from '~/components/ui/ErrorBoundary';

interface ErrorContextValue {
  error: Error | null;
  toasts: ToastItem[];
  handleError: (error: unknown) => void;
  clearError: () => void;
  showToast: (type: ToastType, message: string, duration?: number) => void;
  dismissToast: (id: string) => void;
}

const ErrorContext = createContext<ErrorContextValue | null>(null);

export function useErrorContext() {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useErrorContext must be used within ErrorProvider');
  }
  return context;
}

export interface ErrorProviderProps {
  children: ReactNode;
}

export function ErrorProvider({ children }: ErrorProviderProps) {
  const [error, setError] = useState<Error | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const showToast = useCallback((type: ToastType, message: string, duration = 5000) => {
    const id = crypto.randomUUID();
    const toast: ToastItem = { id, type, message, duration };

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

    setError(new Error(errorMessage));
    showToast('error', errorMessage);

    console.error('Error:', error);
  }, [showToast]);

  return (
    <ErrorContext.Provider
      value={{
        error,
        toasts,
        handleError,
        clearError,
        showToast,
        dismissToast,
      }}
    >
      <DefaultErrorBoundary
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-900">
            <div className="flex flex-col items-center gap-6 rounded-lg bg-slate-800 p-8 text-white">
              <div className="text-6xl">⚠️</div>
              <h2 className="text-2xl font-bold">Something went wrong</h2>
              <p className="text-slate-400">Please refresh the page or go back to home.</p>
              <div className="flex gap-4">
                <button
                  onClick={() => window.location.reload()}
                  className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-700"
                >
                  Refresh Page
                </button>
                <a
                  href="/"
                  className="rounded bg-slate-600 px-4 py-2 hover:bg-slate-500"
                >
                  Go Home
                </a>
              </div>
            </div>
          </div>
        }
      >
        {children}
      </DefaultErrorBoundary>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ErrorContext.Provider>
  );
}
