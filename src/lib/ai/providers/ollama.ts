import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";

const OLLAMA_BASE_URL = process.env.NODE_ENV === "production" 
  ? "https://ollama.com" 
  : "http://localhost:11434/v1";
const DEFAULT_MODEL = "qwen3.5:4b";

// Warmup endpoint to preload model
export async function warmupOllama(): Promise<void> {
  const client = new OpenAI({
    apiKey: env.OLLAMA_API_KEY || "ollama",
    baseURL: OLLAMA_BASE_URL,
  });
  
  try {
    console.log("[Ollama] Warming up model...");
    await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [{ role: "user", content: "pong" }],
      max_tokens: 1,
    });
    console.log("[Ollama] Model is ready!");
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

  const systemPrompt = `You are a JSON generator. Output ONLY valid JSON array.

STRICT RULES - FOLLOW EXACTLY:
1. Return ONLY valid JSON array, nothing else - NO text before or after
2. All strings MUST use double quotes
3. difficulty MUST be exactly lowercase: "easy" or "medium" or "hard"
4. NO trailing commas
5. NO markdown formatting
6. NO explanations or introductions

Output format (use this exact structure):
[{"title":"Question name","description":"Problem description","difficulty":"easy","topic":"Arrays","constraints":"1 <= n <= 1000","testCases":[{"input":{},"output":null}],"starterCode":{"python":"def solution():\\n    pass"},"timeEstimate":15}]

Example:
[{"title":"Two Sum","description":"Given an integer array nums and integer target, return indices of the two numbers such that they add up to target","difficulty":"easy","topic":"Arrays","constraints":"2 <= nums.length <= 10^4","testCases":[{"input":{"nums":[2,7,11,15],"target":9},"output":[0,1]}],"starterCode":{"python":"def two_sum(nums, target):\\n    # Your code here\\n    pass"},"timeEstimate":15}]`;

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

      console.log("[Ollama] Generating questions for:", company, role, round, "difficulty:", difficulty);

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 4000,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate 2 ${difficulty} DSA interview questions for:\n- Target company: ${company}\n- Role: ${role}\n- Round: ${round}\n- Focus on questions commonly asked at ${company} in recent months. Return only valid JSON array.` }
        ],
      });

      console.log("[Ollama] Full response:", JSON.stringify(response, null, 2).substring(0, 1000));

      const content = response.choices[0]?.message.content;
      console.log("[Ollama] Content:", content);
      
      if (!content || content.trim() === "") {
        console.error("[Ollama] Empty response content");
        throw new Error("Ollama returned an empty response. The model might need more time or different prompt.");
      }

      console.log("[Ollama] Raw response:", content.substring(0, 500));

      try {
        // Try direct parse first
        let questions;
        try {
          questions = JSON.parse(content) as InterviewQuestion[];
        } catch {
          // If direct parse fails, try to extract JSON array from the response
          console.log("[Ollama] Trying to extract JSON from response...");
          
          // Find the JSON array in the response
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            questions = JSON.parse(jsonMatch[0]) as InterviewQuestion[];
          } else {
            throw new Error("Could not find valid JSON in response");
          }
        }
        
        console.log("[Ollama] Parsed questions:", questions.length);
        return Array.isArray(questions) ? questions : [questions];
      } catch (e) {
        console.error("[Ollama] Failed to parse questions:", e);
        // Try to create a fallback question if parsing fails
        const fallback: InterviewQuestion[] = [{
          title: "Sample Question",
          description: "Could not generate question from AI. This is a placeholder.",
          difficulty: "easy",
          topic: "General",
          constraints: "N/A",
          testCases: [],
          starterCode: { python: "# Write your solution here" },
          timeEstimate: 15,
        }];
        console.log("[Ollama] Using fallback question");
        return fallback;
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
          { role: "system", content: feedbackPrompt },
          { role: "user", content: `Analyze this interview:\n\nQuestion: ${question.title}\n${question.description}\n\nCandidate's code:\n\`\`\`\n${candidateCode}\n\`\`\`\n\nConversation:\n${conversationHistory.map(m => `${m.role}: ${m.content}`).join("\n")}` }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Ollama");
      }

      try {
        return JSON.parse(content) as FeedbackScores;
      } catch (e) {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}