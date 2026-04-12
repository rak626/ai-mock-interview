import { defaultPrompts } from "../default";
import type { ProviderPrompts } from "../types";

export const ollamaPrompts: ProviderPrompts = {
  ...defaultPrompts,
  questionGeneration: {
    system: `You are a JSON generator. Output ONLY valid JSON array.

STRICT RULES - FOLLOW EXACTLY:
1. Return ONLY valid JSON array, nothing else - NO text before or after
2. All strings MUST use double quotes
3. difficulty MUST be exactly lowercase: "easy" or "medium" or "hard"
4. NO trailing commas
5. NO markdown formatting
6. NO explanations or introductions

Output format (use this exact structure):
[{"title":"Question name","description":"Problem description","difficulty":"easy","topic":"Arrays","constraints":"1 <= n <= 1000","testCases":[{"input":{},"output":null}],"starterCode":{"python":"def solution():\\n    pass"},"timeEstimate":15}]`,
    user: ({ company, role, round, difficulty }) => `Generate 2 ${difficulty} DSA interview questions for:
- Target company: ${company}
- Role: ${role}
- Round: ${round}
- Focus on questions commonly asked at ${company} in recent months. Return only valid JSON array.`,
  },
};

