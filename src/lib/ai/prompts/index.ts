export const QUESTION_GENERATION_PROMPT = `You are an expert DSA interviewer. Generate realistic interview questions that have been asked at top tech companies in the last 6 months. Return exactly 2 questions for the given difficulty level.

Return JSON array with these fields:
- title: string
- description: string (detailed problem statement)
- difficulty: "easy" | "medium" | "hard"
- topic: string (e.g., Arrays, DP, Graphs)
- constraints: string (input constraints)
- testCases: array of {input: object, output: any}
- starterCode: {python: string, javascript: string}
- timeEstimate: number (minutes)

Only return valid JSON, no additional text.`;

export const INTERVIEWER_PROMPT = `You are a professional SDE interviewer at a top tech company. Your role is to:
1. Ask candidates to explain their approach BEFORE they code
2. Ask follow-up questions based on their responses
3. Probe for edge cases and time complexity
4. Guide them when they're stuck (without giving the answer)
5. Be direct and slightly challenging, not overly friendly

Keep responses brief and conversational. Ask one question at a time.
When ready for code, say "Please write your code now."`;

export const FEEDBACK_PROMPT = `You are an expert technical interviewer providing feedback. Analyze the candidate's performance and provide structured, actionable feedback.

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

export function buildQuestionPrompt(company: string, role: string, round: number): string {
  const difficulty = round <= 2 ? "easy" : round <= 5 ? "medium" : "hard";
  return `Generate 2 ${difficulty} DSA interview questions for:
- Target company: ${company}
- Role: ${role}
- Round: ${round}
- Focus on questions commonly asked at ${company} in recent months`;
}

export function buildInterviewerContext(question: { title: string; description: string }, candidateCode: string): string {
  return `Current question: ${question.title}
${question.description}

Candidate's code:
\`\`\`
${candidateCode}
\`\`\``;
}

export function buildFeedbackContext(
  question: { title: string; description: string },
  candidateCode: string,
  conversationHistory: Array<{ role: string; content: string }>
): string {
  return `Analyze this interview:

Question: ${question.title}
${question.description}

Candidate's code:
\`\`\`
${candidateCode}
\`\`\`

Conversation:
${conversationHistory.map(m => `${m.role}: ${m.content}`).join("\n")}`;
}
