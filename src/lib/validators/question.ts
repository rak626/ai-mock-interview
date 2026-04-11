import { z } from 'zod';

export const difficultySchema = z.enum(['easy', 'medium', 'hard']);

export const questionStatusSchema = z.enum(['pending', 'in_progress', 'completed', 'skipped']);

export const addQuestionToInterviewSchema = z.object({
  interview_id: z.string().uuid('Invalid interview ID'),
  question_id: z.string().uuid('Invalid question ID'),
  order: z.number().int().min(0),
});

export type AddQuestionToInterviewInput = z.infer<typeof addQuestionToInterviewSchema>;

export const updateQuestionStatusSchema = z.object({
  status: questionStatusSchema,
});

export type UpdateQuestionStatusInput = z.infer<typeof updateQuestionStatusSchema>;

export const questionIdSchema = z.object({
  id: z.string().uuid('Invalid question ID'),
});

export type QuestionIdInput = z.infer<typeof questionIdSchema>;

export const getInterviewQuestionsSchema = z.object({
  interview_id: z.string().uuid('Invalid interview ID'),
});

export type GetInterviewQuestionsInput = z.infer<typeof getInterviewQuestionsSchema>;
