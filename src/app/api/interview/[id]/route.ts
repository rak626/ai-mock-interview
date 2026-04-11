import { z } from 'zod';
import { db } from '~/server/db';
import { interviews } from '~/server/db/schema';
import { eq } from 'drizzle-orm';
import { requireSession, jsonError, jsonSuccess } from '~/lib/api-helpers';

const paramsSchema = z.object({
  id: z.string().uuid(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = paramsSchema.parse(await params);

    const interview = await db.query.interviews.findFirst({
      where: (interviews, { eq }) => eq(interviews.id, id),
    });

    if (!interview) {
      return jsonError('Interview not found', 404);
    }

    if (interview.user_id !== session.user.id) {
      return jsonError('Unauthorized', 403);
    }

    return jsonSuccess(interview);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return jsonError('Unauthorized', 401);
    }
    if (error instanceof z.ZodError) {
      return jsonError('Invalid interview ID', 400);
    }
    console.error('Error fetching interview:', error);
    return jsonError('Failed to fetch interview', 500);
  }
}
