export * from './client';
export * from './query-client';
export * from './query-keys';
export * from './endpoints';

import { interviewApi } from './endpoints/interview';
import { questionApi } from './endpoints/question';
import { aiApi } from './endpoints/ai';
import { authApi } from './endpoints/auth';

export const api = {
  interview: interviewApi,
  question: questionApi,
  ai: aiApi,
  auth: authApi,
} as const;

export type API = typeof api;
