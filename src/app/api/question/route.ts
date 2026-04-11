import { db } from "~/server/db";
import { questions } from "~/server/db/schema";
import { getSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return jsonError("Unauthorized", 401);
  }

  const allQuestions = await db.query.questions.findMany();
  return jsonSuccess(allQuestions);
}