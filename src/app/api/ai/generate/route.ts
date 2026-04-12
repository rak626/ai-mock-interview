import {z} from "zod";
import {db} from "~/server/db";
import {questions} from "~/server/db/schema";
import {generateInterviewQuestions} from "~/lib/ai/interview";
import {requireSession, jsonError, jsonSuccess} from "~/lib/api-helpers";

const generateSchema = z.object({
    company: z.string(),
    role: z.string(),
    round: z.number(),
});

export async function POST(request: Request) {
    const session = await requireSession();

    const body = await request.json();
    const parsed = generateSchema.safeParse(body);

    if (!parsed.success) {
        return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
    }

    const {company, role, round} = parsed.data;

    try {
        console.log('[AI Generate] Starting question generation:', {company, role, round});
        const aiQuestions = await generateInterviewQuestions(company, role, round);
        console.log('[AI Generate] Generated questions count:', aiQuestions.length);

        const savedQuestions = [];
        const fallbackDifficulty: "medium" | "hard" = round <= 2 ? "medium" : "hard";
        for (const q of aiQuestions) {
            const qAny = q as any;
            const testCases = qAny.testCases ?? qAny.test_cases ?? [];
            const starterCode = qAny.starterCode ?? qAny.starter_code ?? {};
            const timeEstimate = qAny.timeEstimate ?? qAny.time_estimate ?? 30;
            const rawDifficulty = typeof qAny.difficulty === "string" ? qAny.difficulty.toLowerCase() : "";
            const normalizedDifficulty: "medium" | "hard" =
                rawDifficulty === "hard" ? "hard" :
                rawDifficulty === "medium" ? "medium" :
                fallbackDifficulty;
            const interviewerPrompt = typeof qAny.interviewerPrompt === "string" && qAny.interviewerPrompt.trim().length > 0
                ? qAny.interviewerPrompt.trim()
                : typeof qAny.interviewer_prompt === "string" && qAny.interviewer_prompt.trim().length > 0
                  ? qAny.interviewer_prompt.trim()
                  : `Solve the following problem:\n\n${qAny.description}`;

            const [saved] = await db.insert(questions).values({
                title: qAny.title,
                description: qAny.description,
                interviewer_prompt: interviewerPrompt,
                difficulty: normalizedDifficulty,
                topic: qAny.topic,
                constraints: qAny.constraints,
                test_cases: JSON.stringify(testCases),
                starter_code: JSON.stringify(starterCode),
                time_estimate: timeEstimate,
                source_companies: JSON.stringify([company]),
            }).returning();
            if (saved) {
                savedQuestions.push(saved);
            }
        }
        console.log('[AI Generate] Saved questions:', savedQuestions.length);

        return jsonSuccess(savedQuestions);
    } catch (error) {
        console.error("[AI] Failed to generate questions:", error);
        return jsonError("Failed to generate questions", 500);
    }
}
