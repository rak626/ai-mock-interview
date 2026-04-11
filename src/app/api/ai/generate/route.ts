import { z } from "zod";
import { db } from "~/server/db";
import { questions } from "~/server/db/schema";
import { generateInterviewQuestions } from "~/lib/ai/interview";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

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

  const { company, role, round } = parsed.data;

  try {
    console.log('[AI Generate] Starting question generation:', { company, role, round });
    const aiQuestions = await generateInterviewQuestions(company, role, round);
    console.log('[AI Generate] Generated questions count:', aiQuestions.length);

    const savedQuestions = [];
    for (const q of aiQuestions) {
      const qAny = q as any;
      const [saved] = await db.insert(questions).values({
        title: qAny.title,
        description: qAny.description,
        difficulty: qAny.difficulty,
        topic: qAny.topic,
        constraints: qAny.constraints,
        test_cases: JSON.stringify(qAny.test_cases),
        starter_code: JSON.stringify(qAny.starter_code),
        time_estimate: qAny.time_estimate,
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