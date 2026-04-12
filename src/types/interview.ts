export type InterviewStatus = 'scheduled' | 'in_progress' | 'completed';

export interface Interview {
  id: string;
  user_id: string;
  company: string;
  role: string;
  round: number;
  status: InterviewStatus;
  scheduled_at: Date | null;
  started_at: Date | null;
  ended_at: Date | null;
  duration: number | null;
  exit_warning_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateInterviewInput {
  company: string;
  role: string;
  round: number;
  scheduled_at?: Date;
}

export interface UpdateInterviewInput {
  company?: string;
  role?: string;
  round?: number;
  status?: InterviewStatus;
  scheduled_at?: Date | null;
  started_at?: Date | null;
  ended_at?: Date | null;
  duration?: number | null;
  exit_warning_count?: number;
}

export interface InterviewWithRelations extends Interview {
  questions?: InterviewQuestion[];
  messages?: Message[];
  feedback?: Feedback;
}

export interface InterviewQuestion {
  id: string;
  interview_id: string;
  question_id: string;
  order: number;
  status: QuestionStatus;
  code: string | null;
  is_correct: boolean | null;
  started_at: Date | null;
  completed_at: Date | null;
  question?: Question;
}

export type QuestionStatus = 'pending' | 'in_progress' | 'completed' | 'skipped';

export interface Question {
  id: string;
  title: string;
  description: string;
  interviewer_prompt: string | null;
  interviewerPrompt?: string | null;
  difficulty: Difficulty;
  topic: string;
  constraints: string | null;
  test_cases: string;
  starter_code: string;
  time_estimate: number | null;
  source_companies: string;
  created_at: Date;
  updated_at: Date;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Message {
  id: string;
  interview_id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Feedback {
  id: string;
  interview_id: string;
  status: 'pending' | 'generating' | 'completed';
  overall_score: number | null;
  problem_understanding: number | null;
  approach_selection: number | null;
  code_quality: number | null;
  communication: number | null;
  edge_case_handling: number | null;
  time_complexity: number | null;
  strengths: string[];
  weaknesses: string[];
  missed_edge_cases: string[];
  suggested_approach: string | null;
  recommendations: string[];
  ai_analysis: string | null;
  created_at: Date;
  updated_at: Date;
}

export const ROLE_DURATIONS: Record<string, number> = {
  'SDE I': 30,
  'SDE II': 30,
  'Senior SDE': 40,
  'Staff Engineer': 40,
  'Principal Engineer': 45,
} as const;

export function getDurationByRole(role: string): number {
  return ROLE_DURATIONS[role] ?? 30;
}

export const ROLES = Object.keys(ROLE_DURATIONS) as readonly string[];
