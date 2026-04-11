'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

export interface QueryClientConfig {
  staleTime?: number;
  gcTime?: number;
  retry?: number | boolean;
  refetchOnWindowFocus?: boolean;
}

const DEFAULT_CONFIG: QueryClientConfig = {
  staleTime: 1000 * 60 * 5,
  gcTime: 1000 * 60 * 10,
  retry: 2,
  refetchOnWindowFocus: false,
};

export function createQueryClient(config: QueryClientConfig = {}) {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: mergedConfig.staleTime,
        gcTime: mergedConfig.gcTime,
        retry: mergedConfig.retry,
        refetchOnWindowFocus: mergedConfig.refetchOnWindowFocus,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export interface QueryProviderProps {
  children: ReactNode;
  queryClient?: QueryClient;
  config?: QueryClientConfig;
}

export function QueryProvider({ 
  children, 
  queryClient: clientProp,
  config 
}: QueryProviderProps) {
  const [queryClient] = useState(() => clientProp ?? createQueryClient(config));
  
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export { QueryClient };
