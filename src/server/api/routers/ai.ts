import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
} from "~/server/api/trpc";
import { generateInterviewQuestions, getAIInterviewerResponse } from "~/lib/ai/interview";
import { warmupOllama } from "~/lib/ai/providers/ollama";
import { runTestCases } from "~/lib/ai/judge0";
import { eq } from "drizzle-orm";
import { questions, messages } from "~/server/db/schema";

export const aiRouter = createTRPCRouter({
  generateQuestions: protectedProcedure
    .input(z.object({
      company: z.string(),
      role: z.string(),
      round: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        console.log("[AI Router] Generating questions for:", input);
        
        const aiQuestions = await generateInterviewQuestions(
          input.company,
          input.role,
          input.round
        );

        console.log("[AI Router] Got questions from AI:", aiQuestions.length);

        const savedQuestions = [];
        for (const q of aiQuestions) {
          console.log("[AI Router] Saving question:", q.title);
          const [saved] = await ctx.db.insert(questions).values({
            title: q.title,
            description: q.description,
            difficulty: q.difficulty,
            topic: q.topic,
            constraints: q.constraints,
            testCases: JSON.stringify(q.testCases),
            starterCode: JSON.stringify(q.starterCode),
            timeEstimate: q.timeEstimate,
            sourceCompanies: JSON.stringify([input.company]),
          }).returning();
          if (saved) {
            savedQuestions.push(saved);
            console.log("[AI Router] Saved question ID:", saved.id);
          }
        }

        return savedQuestions;
      } catch (error) {
        console.error("[AI Router] Failed to generate questions:", error);
        throw new Error("Failed to generate questions");
      }
    }),

  warmup: protectedProcedure
    .mutation(async () => {
      await warmupOllama();
      return { success: true };
    }),

  chat: protectedProcedure
    .input(z.object({
      interviewId: z.string(),
      question: z.object({
        title: z.string(),
        description: z.string(),
      }),
      candidateCode: z.string(),
      message: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        const conversation = await ctx.db.query.messages.findMany({
          where: eq(messages.interviewId, input.interviewId),
          orderBy: (messages, { asc }) => [asc(messages.timestamp)],
        });

        const chatHistory = conversation.map(m => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }));

        chatHistory.push({ role: "user", content: input.message });

        const aiResponse = await getAIInterviewerResponse(
          chatHistory,
          { ...input.question, difficulty: "medium", topic: "", constraints: "", testCases: [], starterCode: {}, timeEstimate: 0 },
          input.candidateCode
        );

        await ctx.db.insert(messages).values({
          interviewId: input.interviewId,
          role: "user",
          content: input.message,
        });

        await ctx.db.insert(messages).values({
          interviewId: input.interviewId,
          role: "assistant",
          content: aiResponse,
        });

        return { response: aiResponse };
      } catch (error) {
        console.error("Failed to get AI response:", error);
        throw new Error("Failed to get response from AI");
      }
    }),

  runCode: protectedProcedure
    .input(z.object({
      code: z.string(),
      language: z.enum(["python", "javascript", "java", "cpp", "c"]),
      testCases: z.array(z.object({
        input: z.record(z.unknown()),
        output: z.unknown(),
      })),
    }))
    .mutation(async ({ input }) => {
      try {
        const testCasesWithOutput = input.testCases.filter(tc => tc.output !== undefined) as {
          input: Record<string, unknown>;
          output: unknown;
        }[];
        
        const results = await runTestCases(
          input.code,
          input.language,
          testCasesWithOutput
        );

        const passed = results.every(r => r.passed);
        return { results, passed };
      } catch (error) {
        console.error("Failed to run code:", error);
        throw new Error("Failed to execute code");
      }
    }),

  // Feedback generation disabled for now
  /*
  generateFeedback: protectedProcedure
    .input(z.object({
      interviewId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // ... entire function commented out
    }),
  */
});