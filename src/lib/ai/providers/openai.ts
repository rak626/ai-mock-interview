import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";
import {
  QUESTION_GENERATION_PROMPT,
  INTERVIEWER_PROMPT,
  FEEDBACK_PROMPT,
  buildQuestionPrompt,
  buildInterviewerContext,
  buildFeedbackContext,
} from "../prompts";

const MODEL = "gpt-4o";

export function createOpenAIProvider(): AIProvider {
  let client: OpenAI | null = null;

  const getClient = () => {
    if (!client) {
      const apiKey = env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not configured");
      }
      client = new OpenAI({ apiKey });
    }
    return client;
  };

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      console.log(`[OpenAI] Generating questions: ${company}, ${role}, round ${round}`);

      const response = await c.chat.completions.create({
        model: MODEL,
        max_tokens: 4000,
        messages: [
          { role: "system", content: QUESTION_GENERATION_PROMPT },
          { role: "user", content: buildQuestionPrompt(company, role, round) }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from OpenAI");
      }

      try {
        const questions = JSON.parse(content) as InterviewQuestion[];
        return Array.isArray(questions) ? questions : [questions];
      } catch {
        throw new Error("Failed to generate questions");
      }
    },

    async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
      const c = getClient();
      const conversationHistory = messages.map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({
        role: "user",
        content: buildInterviewerContext(question, candidateCode),
      });

      console.log(`[OpenAI] Chat request: ${messages.length + 1} messages, question: ${question.title}`);

      const response = await c.chat.completions.create({
        model: MODEL,
        max_tokens: 500,
        messages: [
          { role: "system", content: INTERVIEWER_PROMPT },
          ...conversationHistory
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from OpenAI");
      }
      return content;
    },

    async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
      const c = getClient();

      const response = await c.chat.completions.create({
        model: MODEL,
        max_tokens: 3000,
        messages: [
          { role: "system", content: FEEDBACK_PROMPT },
          { role: "user", content: buildFeedbackContext(question, candidateCode, conversationHistory) }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from OpenAI");
      }

      try {
        return JSON.parse(content) as FeedbackScores;
      } catch {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}
