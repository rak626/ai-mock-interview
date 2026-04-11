import { db } from '~/server/db';
import { interviews } from '~/server/db/schema';
import { desc } from 'drizzle-orm';
import { requireSession, jsonError, jsonSuccess, validateRequest } from '~/lib/api-helpers';
import { createInterviewSchema } from '~/lib/validators/interview';

export async function GET() {
  try {
    const session = await requireSession();

    const userInterviews = await db.query.interviews.findMany({
      where: (interviews, { eq }) => eq(interviews.user_id, session.user.id),
      orderBy: [desc(interviews.created_at)],
    });

    return jsonSuccess(userInterviews);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return jsonError('Unauthorized', 401);
    }
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();

    const validation = await validateRequest(request, createInterviewSchema);

    if (!validation.success) {
      return jsonError(validation.error, 400);
    }

    const { company, role, round, scheduled_at } = validation.data;
    const scheduledAtDate = scheduled_at 
      ? new Date(scheduled_at) 
      : new Date(Date.now() + 10000);

    const [interview] = await db.insert(interviews).values({
      user_id: session.user.id,
      company,
      role,
      round,
      scheduled_at: scheduledAtDate,
      status: 'scheduled',
    }).returning();

    return jsonSuccess(interview, 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return jsonError('Unauthorized', 401);
    }
    console.error('Error creating interview:', error);
    return jsonError('Failed to create interview', 500);
  }
}
