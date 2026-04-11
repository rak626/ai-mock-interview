import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";

const GOOGLE_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_MODEL = "gemini-2.0-flash";

export function createGoogleProvider(): AIProvider {
  let client: OpenAI | null = null;

  const getClient = () => {
    if (!client) {
      const apiKey = env.GOOGLE_API_KEY;
      if (!apiKey) {
        throw new Error("GOOGLE_API_KEY is not configured");
      }
      client = new OpenAI({
        apiKey,
        baseURL: GOOGLE_BASE_URL,
      });
    }
    return client;
  };

  const systemPrompt = `You are an expert DSA interviewer. Generate realistic interview questions that have been asked at top tech companies in the last 6 months. Return exactly 2 questions for the given difficulty level.

Return JSON array with these fields:
- title: string
- description: string (detailed problem statement)
- difficulty: "easy" | "medium" | "hard"
- topic: string (e.g., Arrays, DP, Graphs)
- constraints: string (input constraints)
- testCases: array of {input: object, output: any}
- starterCode: {python: string, javascript: string}
- timeEstimate: number (minutes)

Only return valid JSON, no additional text.`;

  const interviewerPrompt = `You are a professional SDE interviewer at a top tech company. Your role is to:
1. Ask candidates to explain their approach BEFORE they code
2. Ask follow-up questions based on their responses
3. Probe for edge cases and time complexity
4. Guide them when they're stuck (without giving the answer)
5. Be direct and slightly challenging, not overly friendly

Keep responses brief and conversational. Ask one question at a time.
When ready for code, say "Please write your code now."`;

  const feedbackPrompt = `You are an expert technical interviewer providing feedback. Analyze the candidate's performance and provide structured, actionable feedback.

Return JSON with these exact fields:
- overallScore: number (0-100)
- problemUnderstanding: number (0-100)
- approachSelection: number (0-100)
- codeQuality: number (0-100)
- communication: number (0-100)
- edgeCaseHandling: number (0-100)
- timeComplexity: number (0-100)
- strengths: string[] (at least 3)
- weaknesses: string[] (at least 3)
- missedEdgeCases: string[]
- suggestedApproach: string (better approach if any)
- recommendations: string[] (at least 3)
- aiAnalysis: string (2-3 sentence summary)

Only return valid JSON, no additional text.`;

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      const difficulty = round <= 2 ? "easy" : round <= 5 ? "medium" : "hard";

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 4000,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate 2 ${difficulty} DSA interview questions for:\n- Target company: ${company}\n- Role: ${role}\n- Round: ${round}\n- Focus on questions commonly asked at ${company} in recent months` }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Google");
      }

      try {
        const questions = JSON.parse(content) as InterviewQuestion[];
        return Array.isArray(questions) ? questions : [questions];
      } catch (e) {
        throw new Error("Failed to generate questions");
      }
    },

    async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
      const c = getClient();
      const conversationHistory = messages.map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({
        role: "user",
        content: `Current question: ${question.title}\n${question.description}\n\nCandidate's code:\n\`\`\`\n${candidateCode}\n\`\`\``
      });

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 500,
        messages: [
          { role: "system", content: interviewerPrompt },
          ...conversationHistory
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Google");
      }
      return content;
    },

    async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
      const c = getClient();

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 3000,
        messages: [
          { role: "system", content: feedbackPrompt },
          { role: "user", content: `Analyze this interview:\n\nQuestion: ${question.title}\n${question.description}\n\nCandidate's code:\n\`\`\`\n${candidateCode}\n\`\`\`\n\nConversation:\n${conversationHistory.map(m => `${m.role}: ${m.content}`).join("\n")}` }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Google");
      }

      try {
        return JSON.parse(content) as FeedbackScores;
      } catch (e) {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}