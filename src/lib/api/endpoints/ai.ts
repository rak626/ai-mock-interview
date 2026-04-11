import { fetchAPI, createRequestInit } from '../client';
import type { 
  ChatResponse, 
  ChatRequest, 
  GenerateQuestionsResponse, 
  GenerateQuestionsRequest,
  RunCodeResponse,
  RunCodeRequest,
  FeedbackScores,
  Question 
} from '~/types';

const BASE_URL = '/api/ai';

export interface GenerateFeedbackRequest {
  interview_id: string;
  question: {
    title: string;
    description: string;
  };
  candidate_code: string;
  conversation_history: Array<{
    role: 'user' | 'ai';
    content: string;
  }>;
}

export const aiApi = {
  chat: (data: ChatRequest) =>
    fetchAPI<ChatResponse>(`${BASE_URL}/chat`, createRequestInit(data)),

  generateQuestions: (data: GenerateQuestionsRequest) =>
    fetchAPI<{ id: string }[]>(`${BASE_URL}/generate`, createRequestInit(data)),

  runCode: (data: RunCodeRequest) =>
    fetchAPI<RunCodeResponse>(`${BASE_URL}/run`, createRequestInit(data)),

  generateFeedback: (data: GenerateFeedbackRequest) =>
    fetchAPI<FeedbackScores>(`${BASE_URL}/feedback`, createRequestInit(data)),

  warmup: () =>
    fetchAPI<{ status: string }>(`${BASE_URL}/warmup`, { method: 'POST' }),
} as const;

export type AIApi = typeof aiApi;
