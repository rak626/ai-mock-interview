'use client';

import { SessionProvider } from 'next-auth/react';
import { QueryProvider } from '~/lib/api/query-client';
import { ErrorProvider } from '~/components/ErrorProvider';
import type { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <QueryProvider>
        <ErrorProvider>
          {children}
        </ErrorProvider>
      </QueryProvider>
    </SessionProvider>
  );
}
