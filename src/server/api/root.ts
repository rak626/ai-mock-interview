import { interviewRouter, questionRouter } from "~/server/api/routers/interview";
import { aiRouter } from "~/server/api/routers/ai";
import { authRouter } from "~/server/api/routers/auth";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";

export const appRouter = createTRPCRouter({
  interview: interviewRouter,
  question: questionRouter,
  ai: aiRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;

export const createCaller = createCallerFactory(appRouter);