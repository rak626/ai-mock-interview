import type { Interview, CreateInterviewInput, Question } from './interview';
import type { TestCaseResult, CodeExecutionResult } from './question';
import type { User, CreateUserInput } from './user';

export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

export interface ChatRequest {
  interview_id: string;
  message: string;
  question?: {
    title: string;
    description: string;
  };
  candidate_code?: string;
}

export interface ChatResponse {
  response: string;
  messages?: ChatMessage[];
}

export interface GenerateQuestionsRequest {
  company: string;
  role: string;
  round: number;
}

export interface GenerateQuestionsResponse {
  questions: Question[];
}

export interface RunCodeRequest {
  code: string;
  language: string;
  test_cases: Array<{
    input: Record<string, unknown>;
    output: unknown;
  }>;
}

export interface RunCodeResponse {
  success: boolean;
  output?: string;
  error?: string;
  results?: TestCaseResult[];
  execution_time?: number;
}

export interface FeedbackScores {
  overall_score: number;
  problem_understanding: number;
  approach_selection: number;
  code_quality: number;
  communication: number;
  edge_case_handling: number;
  time_complexity: number;
  strengths: string[];
  weaknesses: string[];
  missed_edge_cases: string[];
  suggested_approach: string;
  recommendations: string[];
  ai_analysis: string;
}

export interface GenerateFeedbackRequest {
  interview_id: string;
  question: {
    title: string;
    description: string;
  };
  candidate_code: string;
  conversation_history: ChatMessage[];
}

export interface APIError {
  message: string;
  code?: string;
  statusCode: number;
}

export type {
  Interview,
  CreateInterviewInput,
  Question,
  User,
  CreateUserInput,
  CodeExecutionResult,
  TestCaseResult,
};
