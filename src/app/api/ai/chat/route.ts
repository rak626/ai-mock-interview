import { db } from '~/server/db';
import { messages } from '~/server/db/schema';
import { getAIInterviewerResponse } from '~/lib/ai/interview';
import { eq, asc } from 'drizzle-orm';
import { requireSession, jsonError, jsonSuccess } from '~/lib/api-helpers';
import { chatSchema } from '~/lib/validators/ai';

export async function POST(request: Request) {
  try {
    await requireSession();

    const body = await request.json();
    const parsed = chatSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message || 'Validation failed', 400);
    }

    const { interview_id, question, candidate_code, message } = parsed.data;

    const conversation = await db.query.messages.findMany({
      where: (messages, { eq }) => eq(messages.interview_id, interview_id),
      orderBy: [asc(messages.timestamp)],
    });

    const chatHistory = conversation.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    chatHistory.push({ role: 'user', content: message });

    const questionData = question ?? { title: 'Coding Question', description: 'Solve the problem' };

    console.log('[AI Chat] Sending request to AI provider, message length:', message.length);

    const aiResponse = await getAIInterviewerResponse(
      chatHistory,
      {
        title: questionData.title,
        description: questionData.description,
        difficulty: 'medium',
        topic: '',
        constraints: '',
        testCases: [],
        starterCode: {},
        timeEstimate: 0,
      },
      candidate_code ?? ''
    );

    console.log('[AI Chat] Received AI response, length:', aiResponse.length);

    await db.insert(messages).values({
      interview_id,
      role: 'user',
      content: message,
    });

    await db.insert(messages).values({
      interview_id,
      role: 'assistant',
      content: aiResponse,
    });

    return jsonSuccess({ response: aiResponse });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return jsonError('Unauthorized', 401);
    }
    console.error('[AI Chat] Failed:', error);
    return jsonError('Failed to get response from AI', 500);
  }
}
