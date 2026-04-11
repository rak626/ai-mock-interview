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

  const ended_at = new Date();
  const duration = interview.started_at
    ? Math.floor((ended_at.getTime() - interview.started_at.getTime()) / 1000)
    : null;

  const [updated] = await db
    .update(interviews)
    .set({
      status: "completed",
      ended_at,
      duration,
    })
    .where(eq(interviews.id, id))
    .returning();

  return jsonSuccess(updated);
}