import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";
import {
  INTERVIEWER_PROMPT,
  FEEDBACK_PROMPT,
  buildQuestionPrompt,
  buildInterviewerContext,
  buildFeedbackContext,
} from "../prompts";

const OLLAMA_BASE_URL = process.env.NODE_ENV === "production" 
  ? "https://ollama.com" 
  : "http://localhost:11434/v1";
const DEFAULT_MODEL = "qwen3.5:4b";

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

  const questionGenerationPrompt = `You are a JSON generator. Output ONLY valid JSON array.

STRICT RULES - FOLLOW EXACTLY:
1. Return ONLY valid JSON array, nothing else - NO text before or after
2. All strings MUST use double quotes
3. difficulty MUST be exactly lowercase: "easy" or "medium" or "hard"
4. NO trailing commas
5. NO markdown formatting
6. NO explanations or introductions

Output format (use this exact structure):
[{"title":"Question name","description":"Problem description","difficulty":"easy","topic":"Arrays","constraints":"1 <= n <= 1000","testCases":[{"input":{},"output":null}],"starterCode":{"python":"def solution():\\n    pass"},"timeEstimate":15}]`;

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      const difficulty = round <= 2 ? "easy" : round <= 5 ? "medium" : "hard";
      
      console.log(`[Ollama] Generating questions: ${company}, ${role}, round ${round}, difficulty: ${difficulty}`);

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 4000,
        messages: [
          { role: "system", content: questionGenerationPrompt },
          { role: "user", content: `Generate 2 ${difficulty} DSA interview questions for:\n- Target company: ${company}\n- Role: ${role}\n- Round: ${round}\n- Focus on questions commonly asked at ${company} in recent months. Return only valid JSON array.` }
        ],
      });

      const content = response.choices[0]?.message.content;
      
      if (!content || content.trim() === "") {
        throw new Error("Ollama returned an empty response");
      }

      try {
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
        return Array.isArray(questions) ? questions : [questions];
      } catch {
        return [{
          title: "Sample Question",
          description: "Could not generate question from AI. This is a placeholder.",
          difficulty: "easy",
          topic: "General",
          constraints: "N/A",
          testCases: [],
          starterCode: { python: "# Write your solution here" },
          timeEstimate: 15,
        }];
      }
    },

    async getChatResponse(messages: ChatMessage[], question: InterviewQuestion, candidateCode: string): Promise<string> {
      const c = getClient();
      const conversationHistory = messages.map(m => ({ role: m.role, content: m.content }));
      conversationHistory.push({
        role: "user",
        content: buildInterviewerContext(question, candidateCode),
      });

      console.log(`[Ollama] Chat request: ${messages.length + 1} messages, question: ${question.title}`);

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 500,
        messages: [
          { role: "system", content: INTERVIEWER_PROMPT },
          ...conversationHistory
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Ollama");
      }
      return content;
    },

    async generateFeedback(question: InterviewQuestion, candidateCode: string, conversationHistory: ChatMessage[]): Promise<FeedbackScores> {
      const c = getClient();

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 3000,
        messages: [
          { role: "system", content: FEEDBACK_PROMPT },
          { role: "user", content: buildFeedbackContext(question, candidateCode, conversationHistory) }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Ollama");
      }

      try {
        return JSON.parse(content) as FeedbackScores;
      } catch {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}
