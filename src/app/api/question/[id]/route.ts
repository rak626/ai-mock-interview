import { z } from "zod";
import { db } from "~/server/db";
import { questions } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

const paramsSchema = z.object({
  id: z.string(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireSession();
  const { id } = paramsSchema.parse(await params);

  const question = await db.query.questions.findFirst({
    where: (questions, { eq }) => eq(questions.id, id),
  });

  if (!question) {
    return jsonError("Question not found", 404);
  }

  return jsonSuccess(question);
}