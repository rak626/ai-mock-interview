import type { AIProviderType, ChatMessage, InterviewQuestion } from "../providers/types";

export type QuestionDifficulty = "easy" | "medium" | "hard";

export interface QuestionPromptInput {
  company: string;
  role: string;
  round: number;
  difficulty: QuestionDifficulty;
}

export interface InterviewerContextInput {
  question: Pick<InterviewQuestion, "title" | "description">;
  candidateCode: string;
}

export interface FeedbackContextInput {
  question: Pick<InterviewQuestion, "title" | "description">;
  candidateCode: string;
  conversationHistory: ChatMessage[];
}

export interface PromptSection<Ctx> {
  system: string;
  user: (ctx: Ctx) => string;
}

export interface ProviderPrompts {
  questionGeneration: PromptSection<QuestionPromptInput>;
  interviewer: PromptSection<InterviewerContextInput>;
  feedback: PromptSection<FeedbackContextInput>;
}

export type PromptRegistry = Partial<Record<AIProviderType, ProviderPrompts>>;

