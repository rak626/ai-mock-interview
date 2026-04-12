import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";
import { getProviderPrompts, inferDifficultyFromRound } from "../prompts";
import { logAI } from "../logger";

const GOOGLE_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_MODEL = "gemini-2.0-flash";
const prompts = getProviderPrompts("google");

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

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      const start = Date.now();
      const request = { company, role, round };

      try {
        const difficulty = inferDifficultyFromRound(round);
        const response = await c.chat.completions.create({
          model: DEFAULT_MODEL,
          max_tokens: 4000,
          messages: [
            { role: "system", content: prompts.questionGeneration.system },
            { role: "user", content: prompts.questionGeneration.user({ company, role, round, difficulty }) }
          ],
        });

        const content = response.choices[0]?.message.content;
        if (!content) {
          throw new Error("Unexpected response from Google");
        }

        const questions = JSON.parse(content) as InterviewQuestion[];
        logAI("Google", "generateQuestions", request, questions, Date.now() - start);
        return Array.isArray(questions) ? questions : [questions];
      } catch (error) {
        logAI("Google", "generateQuestions", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },

    async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
      const c = getClient();
      const start = Date.now();
      const conversationHistory = messages.map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({
        role: "user",
        content: prompts.interviewer.user({
          question,
          candidateCode,
        }),
      });
      const request = { messageCount: messages.length + 1, question: question.title };

      try {
        const response = await c.chat.completions.create({
          model: DEFAULT_MODEL,
          max_tokens: 500,
          messages: [
            { role: "system", content: prompts.interviewer.system },
            ...conversationHistory
          ],
        });

        const content = response.choices[0]?.message.content;
        if (!content) {
          throw new Error("Unexpected response from Google");
        }

        logAI("Google", "getChatResponse", request, content, Date.now() - start);
        return content;
      } catch (error) {
        logAI("Google", "getChatResponse", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },

    async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
      const c = getClient();
      const start = Date.now();
      const request = { question: question.title, conversationLength: conversationHistory.length };

      try {
        const response = await c.chat.completions.create({
          model: DEFAULT_MODEL,
          max_tokens: 3000,
          messages: [
            { role: "system", content: prompts.feedback.system },
            {
              role: "user",
              content: prompts.feedback.user({
                question,
                candidateCode,
                conversationHistory,
              }),
            }
          ],
        });

        const content = response.choices[0]?.message.content;
        if (!content) {
          throw new Error("Unexpected response from Google");
        }

        const feedback = JSON.parse(content) as FeedbackScores;
        logAI("Google", "generateFeedback", request, feedback, Date.now() - start);
        return feedback;
      } catch (error) {
        logAI("Google", "generateFeedback", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },
  };
}
