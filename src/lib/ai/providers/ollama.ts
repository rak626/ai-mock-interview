import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";
import { getProviderPrompts, inferDifficultyFromRound } from "../prompts";
import { logAI } from "../logger";

const OLLAMA_BASE_URL = process.env.NODE_ENV === "production" 
  ? "https://ollama.com" 
  : "http://localhost:11434/v1";
const DEFAULT_MODEL = "qwen3.5:4b";
const prompts = getProviderPrompts("ollama");

export async function warmupOllama(): Promise<void> {
  console.log("[Ollama] Starting warmup...");
  console.log("[Ollama] Base URL:", OLLAMA_BASE_URL);
  console.log("[Ollama] Model:", DEFAULT_MODEL);
  
  const client = new OpenAI({
    apiKey: env.OLLAMA_API_KEY || "ollama",
    baseURL: OLLAMA_BASE_URL,
  });
  
  try {
    console.log("[Ollama] Sending warmup request...");
    const start = Date.now();
    await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: "user", content: "pong" }],
      max_tokens: 1,
    });
    console.log(`[Ollama] Warmup successful (${Date.now() - start}ms)`);
  } catch (error) {
    console.error("[Ollama] Warmup failed:", error);
  }
}

export function createOllamaProvider(): AIProvider {
  let client: OpenAI | null = null;

  const getClient = () => {
    if (!client) {
      const apiKey = env.OLLAMA_API_KEY || "ollama";
      client = new OpenAI({
        apiKey,
        baseURL: OLLAMA_BASE_URL,
      });
    }
    return client;
  };

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      const start = Date.now();
      const difficulty = inferDifficultyFromRound(round);
      const request = { company, role, round, difficulty };

      try {
        const response = await c.chat.completions.create({
          model: DEFAULT_MODEL,
          max_tokens: 4000,
          messages: [
            { role: "system", content: prompts.questionGeneration.system },
            { role: "user", content: prompts.questionGeneration.user({ company, role, round, difficulty }) }
          ],
        });

        const content = response.choices[0]?.message.content;
        
        if (!content || content.trim() === "") {
          throw new Error("Ollama returned an empty response");
        }

        let questions;
        try {
          questions = JSON.parse(content) as InterviewQuestion[];
        } catch {
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            questions = JSON.parse(jsonMatch[0]) as InterviewQuestion[];
          } else {
            throw new Error("Could not find valid JSON in response");
          }
        }
        
        const result = Array.isArray(questions) ? questions : [questions];
        logAI("Ollama", "generateQuestions", request, result, Date.now() - start);
        return result;
      } catch (error) {
        logAI("Ollama", "generateQuestions", request, null, Date.now() - start, error as Error);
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
          throw new Error("Unexpected response from Ollama");
        }

        logAI("Ollama", "getChatResponse", request, content, Date.now() - start);
        return content;
      } catch (error) {
        logAI("Ollama", "getChatResponse", request, null, Date.now() - start, error as Error);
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
          throw new Error("Unexpected response from Ollama");
        }

        const feedback = JSON.parse(content) as FeedbackScores;
        logAI("Ollama", "generateFeedback", request, feedback, Date.now() - start);
        return feedback;
      } catch (error) {
        logAI("Ollama", "generateFeedback", request, null, Date.now() - start, error as Error);
        throw error;
      }
    },
  };
}
