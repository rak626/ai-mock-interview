import Anthropic from "@anthropic-ai/sdk";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";
import { getProviderPrompts, inferDifficultyFromRound } from "../prompts";
import { logAI } from "../logger";

const MODEL = "claude-3-5-sonnet-20241022";
const prompts = getProviderPrompts("anthropic");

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
      const start = Date.now();
      const request = { company, role, round };

      try {
        const difficulty = inferDifficultyFromRound(round);
        const response = await c.messages.create({
          model: MODEL,
          max_tokens: 4000,
          system: prompts.questionGeneration.system,
          messages: [
            { role: "user", content: prompts.questionGeneration.user({ company, role, round, difficulty }) }
          ],
        });

        const content = response.content[0];
        if (!content || content.type !== "text") {
          throw new Error("Unexpected response from Anthropic");
        }

        const questions = JSON.parse(content.text) as InterviewQuestion[];
        logAI("Anthropic", "generateQuestions", request, questions, Date.now() - start);
        return Array.isArray(questions) ? questions : [questions];
      } catch (error) {
        logAI("Anthropic", "generateQuestions", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },

    async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
      const c = getClient();
      const start = Date.now();
      const conversationHistory = messages.map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({
        role: "user" as const,
        content: prompts.interviewer.user({
          question,
          candidateCode,
        }),
      });
      const request = { messageCount: messages.length + 1, question: question.title };

      try {
        const response = await c.messages.create({
          model: MODEL,
          max_tokens: 500,
          system: prompts.interviewer.system,
          messages: conversationHistory,
        });

        const content = response.content[0];
        if (!content || content.type !== "text") {
          throw new Error("Unexpected response from Anthropic");
        }

        logAI("Anthropic", "getChatResponse", request, content.text, Date.now() - start);
        return content.text;
      } catch (error) {
        logAI("Anthropic", "getChatResponse", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },

    async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
      const c = getClient();
      const start = Date.now();
      const request = { question: question.title, conversationLength: conversationHistory.length };

      try {
        const response = await c.messages.create({
          model: MODEL,
          max_tokens: 3000,
          system: prompts.feedback.system,
          messages: [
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

        const content = response.content[0];
        if (!content || content.type !== "text") {
          throw new Error("Unexpected response from Anthropic");
        }

        const feedback = JSON.parse(content.text) as FeedbackScores;
        logAI("Anthropic", "generateFeedback", request, feedback, Date.now() - start);
        return feedback;
      } catch (error) {
        logAI("Anthropic", "generateFeedback", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },
  };
}
