import { z } from 'zod';

export const generateQuestionsSchema = z.object({
  company: z.string().min(1, 'Company is required').max(100),
  role: z.string().min(1, 'Role is required').max(50),
  round: z.number().int().positive().max(20),
});

export type GenerateQuestionsInput = z.infer<typeof generateQuestionsSchema>;

export const chatMessageSchema = z.object({
  role: z.enum(['user', 'ai']),
  content: z.string().min(1),
});

export const chatSchema = z.object({
  interview_id: z.string().uuid('Invalid interview ID'),
  message: z.string().min(1, 'Message is required').max(10000, 'Message too long'),
  question: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
  }).optional(),
  candidate_code: z.string().optional(),
});

export type ChatInput = z.infer<typeof chatSchema>;

export const testCaseSchema = z.object({
  input: z.record(z.unknown()),
  output: z.unknown(),
});

export const runCodeSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  language: z.string().min(1, 'Language is required'),
  test_cases: z.array(testCaseSchema).min(1, 'At least one test case is required'),
});

export type RunCodeInput = z.infer<typeof runCodeSchema>;

export const generateFeedbackSchema = z.object({
  interview_id: z.string().uuid('Invalid interview ID'),
  question: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
  }),
  candidate_code: z.string().min(1),
  conversation_history: z.array(chatMessageSchema),
});

export type GenerateFeedbackInput = z.infer<typeof generateFeedbackSchema>;
