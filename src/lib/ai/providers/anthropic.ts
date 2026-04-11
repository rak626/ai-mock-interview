import Anthropic from "@anthropic-ai/sdk";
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

const MODEL = "claude-3-5-sonnet-20241022";

export function createAnthropicProvider(): AIProvider {
  let client: Anthropic | null = null;

  const getClient = () => {
    if (!client) {
      const apiKey = env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        throw new Error("ANTHROPIC_API_KEY is not configured");
      }
      client = new Anthropic({ apiKey });
    }
    return client;
  };

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      console.log(`[Anthropic] Generating questions: ${company}, ${role}, round ${round}`);

      const response = await c.messages.create({
        model: MODEL,
        max_tokens: 4000,
        system: QUESTION_GENERATION_PROMPT,
        messages: [
          { role: "user", content: buildQuestionPrompt(company, role, round) }
        ],
      });

      const content = response.content[0];
      if (!content || content.type !== "text") {
        throw new Error("Unexpected response from Anthropic");
      }

      try {
        const questions = JSON.parse(content.text) as InterviewQuestion[];
        return Array.isArray(questions) ? questions : [questions];
      } catch {
        throw new Error("Failed to generate questions");
      }
    },

    async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
      const c = getClient();
      const conversationHistory = messages.map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({
        role: "user" as const,
        content: buildInterviewerContext(question, candidateCode),
      });

      console.log(`[Anthropic] Chat request: ${messages.length + 1} messages, question: ${question.title}`);

      const response = await c.messages.create({
        model: MODEL,
        max_tokens: 500,
        system: INTERVIEWER_PROMPT,
        messages: conversationHistory,
      });

      const content = response.content[0];
      if (!content || content.type !== "text") {
        throw new Error("Unexpected response from Anthropic");
      }
      return content.text;
    },

    async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
      const c = getClient();

      const response = await c.messages.create({
        model: MODEL,
        max_tokens: 3000,
        system: FEEDBACK_PROMPT,
        messages: [
          { role: "user", content: buildFeedbackContext(question, candidateCode, conversationHistory) }
        ],
      });

      const content = response.content[0];
      if (!content || content.type !== "text") {
        throw new Error("Unexpected response from Anthropic");
      }

      try {
        return JSON.parse(content.text) as FeedbackScores;
      } catch {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}
