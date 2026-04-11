import { z } from "zod";
import { db } from "~/server/db";
import { messages } from "~/server/db/schema";
import { getAIInterviewerResponse } from "~/lib/ai/interview";
import { eq, asc } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

const chatSchema = z.object({
  interview_id: z.string(),
  question: z.object({
    title: z.string(),
    description: z.string(),
  }),
  candidate_code: z.string(),
  message: z.string(),
});

export async function POST(request: Request) {
  await requireSession();

  const body = await request.json();
  const parsed = chatSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const { interview_id, question, candidate_code, message } = parsed.data;

  try {
    const conversation = await db.query.messages.findMany({
      where: (messages, { eq }) => eq(messages.interview_id, interview_id),
      orderBy: [asc(messages.timestamp)],
    });

    const chatHistory = conversation.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    chatHistory.push({ role: "user", content: message });

    const aiResponse = await getAIInterviewerResponse(
      chatHistory,
      { ...question, difficulty: "medium", topic: "", constraints: "", testCases: [], starterCode: {}, timeEstimate: 0 },
      candidate_code
    );

    await db.insert(messages).values({
      interview_id,
      role: "user",
      content: message,
    });

    await db.insert(messages).values({
      interview_id,
      role: "assistant",
      content: aiResponse,
    });

    return jsonSuccess({ response: aiResponse });
  } catch (error) {
    console.error("[AI Chat] Failed:", error);
    return jsonError("Failed to get response from AI", 500);
  }
}