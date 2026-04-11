import { fetchAPI, createRequestInit, createPATCHInit, createDELETEInit } from '../client';
import type { Interview, CreateInterviewInput, UpdateInterviewInput } from '~/types';

const BASE_URL = '/api/interview';

export const interviewApi = {
  getAll: () => 
    fetchAPI<Interview[]>(BASE_URL, { method: 'GET' }),

  getById: (id: string) => 
    fetchAPI<Interview>(`${BASE_URL}/${id}`, { method: 'GET' }),

  create: (data: CreateInterviewInput) =>
    fetchAPI<Interview>(BASE_URL, createRequestInit(data)),

  update: (id: string, data: UpdateInterviewInput) =>
    fetchAPI<Interview>(`${BASE_URL}/${id}`, createPATCHInit(data)),

  start: (id: string) =>
    fetchAPI<Interview>(`${BASE_URL}/${id}/start`, { method: 'POST' }),

  end: (id: string) =>
    fetchAPI<Interview>(`${BASE_URL}/${id}/end`, { method: 'POST' }),

  incrementExitWarning: (id: string) =>
    fetchAPI<{ warningCount: number }>(`${BASE_URL}/${id}/exit-warning`, { method: 'POST' }),

  delete: (id: string) =>
    fetchAPI<void>(`${BASE_URL}/${id}`, createDELETEInit()),
} as const;

export type InterviewApi = typeof interviewApi;
