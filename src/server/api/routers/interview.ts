import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
} from "~/server/api/trpc";
import { interviews, questions, interviewQuestions } from "~/server/db/schema";
import { eq, desc, asc } from "drizzle-orm";

export const interviewRouter = createTRPCRouter({
  create: protectedProcedure
    .input(z.object({
      company: z.string().min(1),
      role: z.enum(["SDE I", "SDE II", "Senior SDE", "Staff Engineer", "Principal Engineer"]),
      round: z.number().min(1).max(10),
      scheduledAt: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const scheduledAt = input.scheduledAt || new Date(Date.now() + 10000);
      
      const [interview] = await ctx.db.insert(interviews).values({
        userId: ctx.session.user.id,
        company: input.company,
        role: input.role,
        round: input.round,
        scheduledAt,
        status: "scheduled",
      }).returning();

      return interview;
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const interview = await ctx.db.query.interviews.findFirst({
        where: eq(interviews.id, input.id),
      });

      return interview;
    }),

  getAll: protectedProcedure.query(async ({ ctx }) => {
    const userInterviews = await ctx.db.query.interviews.findMany({
      where: eq(interviews.userId, ctx.session.user.id),
      orderBy: [desc(interviews.createdAt)],
    });

    return userInterviews;
  }),

  start: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [interview] = await ctx.db
        .update(interviews)
        .set({
          status: "in_progress",
          startedAt: new Date(),
        })
        .where(eq(interviews.id, input.id))
        .returning();

      return interview;
    }),

  end: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.interviews.findFirst({
        where: eq(interviews.id, input.id),
      });

      if (!existing) {
        throw new Error("Interview not found");
      }

      const endedAt = new Date();
      const duration = existing.startedAt
        ? Math.floor((endedAt.getTime() - existing.startedAt.getTime()) / 1000)
        : null;

      const [interview] = await ctx.db
        .update(interviews)
        .set({
          status: "completed",
          endedAt,
          duration,
        })
        .where(eq(interviews.id, input.id))
        .returning();

      return interview;
    }),

  incrementExitWarning: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.interviews.findFirst({
        where: eq(interviews.id, input.id),
      });

      if (!existing) {
        throw new Error("Interview not found");
      }

      const newCount = (existing.exitWarningCount || 0) + 1;

      const [interview] = await ctx.db
        .update(interviews)
        .set({
          exitWarningCount: newCount,
        })
        .where(eq(interviews.id, input.id))
        .returning();

      return interview;
    }),
});

export const questionRouter = createTRPCRouter({
  getAll: protectedProcedure
    .input(z.object({
      difficulty: z.enum(["easy", "medium", "hard"]).optional(),
      topic: z.string().optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const allQuestions = await ctx.db.query.questions.findMany();
      return allQuestions;
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const question = await ctx.db.query.questions.findFirst({
        where: eq(questions.id, input.id),
      });
      return question;
    }),

  addToInterview: protectedProcedure
    .input(z.object({
      interviewId: z.string(),
      questionId: z.string(),
      order: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [interviewQuestion] = await ctx.db.insert(interviewQuestions).values({
        interviewId: input.interviewId,
        questionId: input.questionId,
        order: input.order,
        status: "pending",
      }).returning();

      return interviewQuestion;
    }),

  getInterviewQuestions: protectedProcedure
    .input(z.object({ interviewId: z.string() }))
    .query(async ({ ctx, input }) => {
      const iqs = await ctx.db.query.interviewQuestions.findMany({
        where: eq(interviewQuestions.interviewId, input.interviewId),
        orderBy: [asc(interviewQuestions.order)],
        with: {
          question: true,
        },
      });
      return iqs;
    }),

  updateStatus: protectedProcedure
    .input(z.object({
      id: z.string(),
      status: z.enum(["pending", "in_progress", "completed"]),
      code: z.string().optional(),
      isCorrect: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const updateData: Record<string, unknown> = {
        status: input.status,
      };

      if (input.code !== undefined) {
        updateData.code = input.code;
      }
      if (input.isCorrect !== undefined) {
        updateData.isCorrect = input.isCorrect;
      }
      if (input.status === "in_progress") {
        updateData.startedAt = new Date();
      }
      if (input.status === "completed") {
        updateData.completedAt = new Date();
      }

      const [iq] = await ctx.db
        .update(interviewQuestions)
        .set(updateData)
        .where(eq(interviewQuestions.id, input.id))
        .returning();

      return iq;
    }),

  seed: protectedProcedure.mutation(async ({ ctx }) => {
    const sampleQuestions = [
      {
        title: "Two Sum",
        description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
        difficulty: "easy" as const,
        topic: "Arrays",
        constraints: "2 <= nums.length <= 10^4",
        testCases: JSON.stringify([
          { input: { nums: [2, 7, 11, 15], target: 9 }, output: [0, 1] },
        ]),
        starterCode: JSON.stringify({ 
          python: "def two_sum(nums, target):\n    pass", 
          javascript: "function twoSum(nums, target) {}" 
        }),
        timeEstimate: 15,
        sourceCompanies: JSON.stringify(["Google", "Amazon", "Apple"]),
      },
      {
        title: "Valid Parentheses",
        description: "Given a string s containing just the characters open and close brackets, determine if the input string is valid.",
        difficulty: "easy" as const,
        topic: "Stacks",
        constraints: "1 <= s.length <= 10^4",
        testCases: JSON.stringify([
          { input: { s: "()" }, output: true },
        ]),
        starterCode: JSON.stringify({ 
          python: "def is_valid(s):\n    pass", 
          javascript: "function isValid(s) {}" 
        }),
        timeEstimate: 10,
        sourceCompanies: JSON.stringify(["Amazon", "Microsoft"]),
      },
      {
        title: "Maximum Subarray",
        description: "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
        difficulty: "medium" as const,
        topic: "Dynamic Programming",
        constraints: "1 <= nums.length <= 10^5",
        testCases: JSON.stringify([
          { input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, output: 6 },
        ]),
        starterCode: JSON.stringify({ 
          python: "def max_subarray(nums):\n    pass", 
          javascript: "function maxSubarray(nums) {}" 
        }),
        timeEstimate: 20,
        sourceCompanies: JSON.stringify(["Amazon", "Microsoft"]),
      },
      {
        title: "LRU Cache",
        description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.",
        difficulty: "medium" as const,
        topic: "Design",
        constraints: "1 <= capacity <= 10^4",
        testCases: JSON.stringify([
          { input: { capacity: 2 }, output: "initialized" },
        ]),
        starterCode: JSON.stringify({ 
          python: "class LRUCache:\n    def __init__(self, capacity):\n        pass", 
          javascript: "class LRUCache {\n  constructor(capacity) {}\n}" 
        }),
        timeEstimate: 30,
        sourceCompanies: JSON.stringify(["Google", "Amazon"]),
      },
      {
        title: "Trapping Rain Water",
        description: "Given n non-negative integers representing an elevation map, compute how much water it can trap after raining.",
        difficulty: "hard" as const,
        topic: "Two Pointers",
        constraints: "n == height.length",
        testCases: JSON.stringify([
          { input: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }, output: 6 },
        ]),
        starterCode: JSON.stringify({ 
          python: "def trap(height):\n    pass", 
          javascript: "function trap(height) {}" 
        }),
        timeEstimate: 30,
        sourceCompanies: JSON.stringify(["Amazon", "Google"]),
      },
      {
        title: "Median of Two Sorted Arrays",
        description: "Given two sorted arrays nums1 and nums2, return the median of the two sorted arrays.",
        difficulty: "hard" as const,
        topic: "Binary Search",
        constraints: "0 <= m <= 1000",
        testCases: JSON.stringify([
          { input: { nums1: [1, 3], nums2: [2] }, output: 2.0 },
        ]),
        starterCode: JSON.stringify({ 
          python: "def find_median(nums1, nums2):\n    pass", 
          javascript: "function findMedian(nums1, nums2) {}" 
        }),
        timeEstimate: 45,
        sourceCompanies: JSON.stringify(["Google", "Apple"]),
      },
    ];

    for (const q of sampleQuestions) {
      await ctx.db.insert(questions).values(q).onConflictDoNothing();
    }

    return { seeded: sampleQuestions.length };
  }),
});