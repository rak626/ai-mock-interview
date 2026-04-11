import { fetchAPI, createRequestInit, createPATCHInit } from '../client';
import type { Question, InterviewQuestion } from '~/types';

const BASE_URL = '/api/question';

export interface AddQuestionInput {
  interview_id: string;
  question_id: string;
  order: number;
}

export interface UpdateStatusInput {
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
}

export const questionApi = {
  getAll: () => 
    fetchAPI<Question[]>(BASE_URL, { method: 'GET' }),

  getById: (id: string) => 
    fetchAPI<Question>(`${BASE_URL}/${id}`, { method: 'GET' }),

  getInterviewQuestions: (interviewId: string) =>
    fetchAPI<InterviewQuestion[]>(`${BASE_URL}/interview?interview_id=${interviewId}`, { method: 'GET' }),

  addToInterview: (data: AddQuestionInput) =>
    fetchAPI<InterviewQuestion>(`${BASE_URL}/add`, createRequestInit(data)),

  updateStatus: (id: string, data: UpdateStatusInput) =>
    fetchAPI<InterviewQuestion>(`${BASE_URL}/${id}/status`, createPATCHInit(data)),

  seed: () =>
    fetchAPI<{ count: number }>(`${BASE_URL}/seed`, { method: 'POST' }),
} as const;

export type QuestionApi = typeof questionApi;
