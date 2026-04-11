import { z } from "zod";
import { db } from "~/server/db";
import { interviews } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

const paramsSchema = z.object({
  id: z.string(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireSession();
  const { id } = paramsSchema.parse(await params);

  const interview = await db.query.interviews.findFirst({
    where: (interviews, { eq }) => eq(interviews.id, id),
  });

  if (!interview) {
    return jsonError("Interview not found", 404);
  }

  if (interview.user_id !== session.user.id) {
    return jsonError("Unauthorized", 403);
  }

  const newCount = (interview.exit_warning_count || 0) + 1;

  const [updated] = await db
    .update(interviews)
    .set({
      exit_warning_count: newCount,
    })
    .where(eq(interviews.id, id))
    .returning();

  return jsonSuccess(updated);
}