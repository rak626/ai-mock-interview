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

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "openai/gpt-oss-120b";

export function createGroqProvider(): AIProvider {
  let client: OpenAI | null = null;

  const getClient = () => {
    if (!client) {
      const apiKey = env.GROQ_API_KEY;
      if (!apiKey) {
        throw new Error("GROQ_API_KEY is not configured");
      }
      client = new OpenAI({
        apiKey,
        baseURL: GROQ_BASE_URL,
      });
    }
    return client;
  };

  const questionGenerationPrompt = `You are a JSON generator. Output ONLY valid JSON array - no markdown, no explanations.

STRICT RULES:
1. Return ONLY valid JSON array, nothing else
2. All strings MUST use double quotes
3. No special unicode characters - use plain ASCII only
4. difficulty MUST be exactly: "easy" or "medium" or "hard"
5. No trailing commas
6. No markdown formatting
7. No backticks in strings - use quotes only

Output format exactly:
[{"title":"Question name","description":"Problem description","difficulty":"easy","topic":"Arrays","constraints":"1 <= n <= 1000","testCases":[{"input":{"nums":[1,2,3],"target":6},"output":[0,1]}],"starterCode":{"python":"def solution():\\n    pass","javascript":"function solution(){}"},"timeEstimate":15}]`;

  return {
    async generateQuestions(company: string, role: string, round: number): Promise<InterviewQuestion[]> {
      const c = getClient();
      console.log(`[Groq] Generating questions: ${company}, ${role}, round ${round}`);

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 4000,
        messages: [
          { role: "system", content: questionGenerationPrompt },
          { role: "user", content: `Generate 2 ${round <= 2 ? "easy" : round <= 5 ? "medium" : "hard"} DSA interview questions for:\n- Target company: ${company}\n- Role: ${role}\n- Round: ${round}\n- Focus on questions commonly asked at ${company} in recent months` }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Groq");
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

      console.log(`[Groq] Chat request: ${messages.length + 1} messages, question: ${question.title}`);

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
        throw new Error("Unexpected response from Groq");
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
        throw new Error("Unexpected response from Groq");
      }

      try {
        return JSON.parse(content) as FeedbackScores;
      } catch {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}
