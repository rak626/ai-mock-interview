import { z } from "zod";
import { db } from "~/server/db";
import { interviewQuestions } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

const paramsSchema = z.object({
  id: z.string(),
});

const updateSchema = z.object({
  status: z.enum(["pending", "in_progress", "completed"]),
  code: z.string().optional(),
  is_correct: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireSession();
  const { id } = paramsSchema.parse(await params);
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const { status, code, is_correct } = parsed.data;
  const updateData: Record<string, unknown> = { status };

  if (code !== undefined) {
    updateData.code = code;
  }
  if (is_correct !== undefined) {
    updateData.is_correct = is_correct;
  }
  if (status === "in_progress") {
    updateData.started_at = new Date();
  }
  if (status === "completed") {
    updateData.completed_at = new Date();
  }

  const [iq] = await db
    .update(interviewQuestions)
    .set(updateData)
    .where(eq(interviewQuestions.id, id))
    .returning();

  return jsonSuccess(iq);
}