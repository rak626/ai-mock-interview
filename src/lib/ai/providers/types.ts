export interface InterviewQuestion {
  title: string;
  description: string;
  interviewerPrompt?: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  constraints: string;
  testCases: { input: Record<string, unknown>; output: unknown }[];
  starterCode: Record<string, string>;
  timeEstimate: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface FeedbackScores {
  overallScore: number;
  problemUnderstanding: number;
  approachSelection: number;
  codeQuality: number;
  communication: number;
  edgeCaseHandling: number;
  timeComplexity: number;
  strengths: string[];
  weaknesses: string[];
  missedEdgeCases: string[];
  suggestedApproach: string;
  recommendations: string[];
  aiAnalysis: string;
}

export interface AIProvider {
  generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]>;
  getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string>;
  generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores>;
}

export type AIProviderType = "anthropic" | "openai" | "ollama" | "google" | "groq";
