import OpenAI from "openai";
import { env } from "~/env";
import type { AIProvider, InterviewQuestion, ChatMessage, FeedbackScores } from "./types";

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

  const systemPrompt = `You are a JSON generator. Output ONLY valid JSON array - no markdown, no explanations.

STRICT RULES:
1. Return ONLY valid JSON array, nothing else
2. All strings MUST use double quotes
3. No special unicode characters - use plain ASCII only
4. difficulty MUST be exactly: "easy" or "medium" or "hard"
5. No trailing commas
6. No markdown formatting
7. No backticks in strings - use quotes only

Output format exactly:
[{"title":"Question name","description":"Problem description","difficulty":"easy","topic":"Arrays","constraints":"1 <= n <= 1000","testCases":[{"input":{"nums":[1,2,3],"target":6},"output":[0,1]}],"starterCode":{"python":"def solution():\n    pass","javascript":"function solution(){}"},"timeEstimate":15}]`;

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

      console.log("[Groq] Generating questions for:", company, role, round, "difficulty:", difficulty);

      const response = await c.chat.completions.create({
        model: DEFAULT_MODEL,
        max_tokens: 4000,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate 2 ${difficulty} DSA interview questions for:\n- Target company: ${company}\n- Role: ${role}\n- Round: ${round}\n- Focus on questions commonly asked at ${company} in recent months` }
        ],
      });

      console.log("[Groq] Full response:", JSON.stringify(response, null, 2).substring(0, 1000));

      const content = response.choices[0]?.message.content;
      console.log("[Groq] Content:", content?.substring(0, 500));

      if (!content) {
        throw new Error("Unexpected response from Groq");
      }

      try {
        let questions;
        try {
          questions = JSON.parse(content) as InterviewQuestion[];
        } catch {
          console.log("[Groq] Direct parse failed, trying JSON extraction...");
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            questions = JSON.parse(jsonMatch[0]) as InterviewQuestion[];
          } else {
            throw new Error("Could not find valid JSON in response");
          }
        }
        console.log("[Groq] Parsed questions:", questions?.length);
        return Array.isArray(questions) ? questions : [questions];
      } catch (e) {
        console.error("[Groq] Failed to parse questions:", e);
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
          { role: "system", content: feedbackPrompt },
          { role: "user", content: `Analyze this interview:\n\nQuestion: ${question.title}\n${question.description}\n\nCandidate's code:\n\`\`\`\n${candidateCode}\n\`\`\`\n\nConversation:\n${conversationHistory.map(m => `${m.role}: ${m.content}`).join("\n")}` }
        ],
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error("Unexpected response from Groq");
      }

      try {
        return JSON.parse(content) as FeedbackScores;
      } catch (e) {
        throw new Error("Failed to generate feedback");
      }
    },
  };
}