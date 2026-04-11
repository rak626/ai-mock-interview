import { z } from "zod";
import { db } from "~/server/db";
import { interviews } from "~/server/db/schema";
import { desc } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

export async function GET() {
  const session = await requireSession();

  const userInterviews = await db.query.interviews.findMany({
    where: (interviews, { eq }) => eq(interviews.user_id, session.user.id),
    orderBy: [desc(interviews.created_at)],
  });

  return jsonSuccess(userInterviews);
}

const createSchema = z.object({
  company: z.string().min(1),
  role: z.enum(["SDE I", "SDE II", "Senior SDE", "Staff Engineer", "Principal Engineer"]),
  round: z.number().min(1).max(10),
  scheduled_at: z.string().datetime().optional(),
});

export async function POST(request: Request) {
  const session = await requireSession();

  const body = await request.json();
  const parsed = createSchema.safeParse(body);

  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return jsonError(firstError?.message || "Validation failed", 400);
  }

  const { company, role, round, scheduled_at } = parsed.data;
  const scheduledAtDate = scheduled_at ? new Date(scheduled_at) : new Date(Date.now() + 10000);

  const [interview] = await db.insert(interviews).values({
    user_id: session.user.id,
    company,
    role,
    round,
    scheduled_at: scheduledAtDate,
    status: "scheduled",
  }).returning();

  return jsonSuccess(interview, 201);
}