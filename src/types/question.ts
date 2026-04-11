import type { Difficulty, Question } from './interview';

export type { Difficulty, Question };

export interface TestCase {
  input: Record<string, unknown>;
  output: unknown;
  is_hidden?: boolean;
}

export interface TestCaseResult {
  input: Record<string, unknown>;
  expected: unknown;
  actual: unknown;
  passed: boolean;
  execution_time?: number;
  error?: string;
}

export interface StarterCode {
  python?: string;
  javascript?: string;
  java?: string;
  cpp?: string;
  c?: string;
  typescript?: string;
  csharp?: string;
  go?: string;
  rust?: string;
}

export interface CodeExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  execution_time?: number;
  results?: TestCaseResult[];
}

export interface AddQuestionToInterviewInput {
  interview_id: string;
  question_id: string;
  order: number;
}

export interface UpdateQuestionStatusInput {
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
}
