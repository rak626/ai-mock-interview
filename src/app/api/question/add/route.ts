import { z } from "zod";
import { db } from "~/server/db";
import { interviewQuestions } from "~/server/db/schema";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

const addSchema = z.object({
  interview_id: z.string(),
  question_id: z.string(),
  order: z.number(),
});

export async function POST(request: Request) {
  await requireSession();

  const body = await request.json();
  const parsed = addSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const { interview_id, question_id, order } = parsed.data;

  const [interviewQuestion] = await db.insert(interviewQuestions).values({
    interview_id,
    question_id,
    order,
    status: "pending",
  }).returning();

  return jsonSuccess(interviewQuestion, 201);
}