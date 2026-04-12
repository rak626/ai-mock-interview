import { z } from "zod";
import { db } from "~/server/db";
import { interviewQuestions } from "~/server/db/schema";
import { eq, asc } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

const querySchema = z.object({
  interview_id: z.string(),
});

export async function GET(request: Request) {
  await requireSession();
  const url = new URL(request.url);
  const interview_id = url.searchParams.get("interview_id");

  const parsed = querySchema.safeParse({ interview_id });
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const iqs = await db.query.interviewQuestions.findMany({
    where: (interviewQuestions, { eq }) => eq(interviewQuestions.interview_id, parsed.data.interview_id),
    orderBy: [asc(interviewQuestions.order)],
    with: {
      question: true,
    },
  });

  const normalized = iqs.map((iq) => ({
    ...iq,
    question: iq.question
      ? {
          ...iq.question,
          interviewerPrompt: iq.question.interviewer_prompt,
        }
      : iq.question,
  }));

  return jsonSuccess(normalized);
}
