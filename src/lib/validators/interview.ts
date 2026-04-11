import { z } from 'zod';

export const interviewStatusSchema = z.enum(['scheduled', 'in_progress', 'completed']);

export const createInterviewSchema = z.object({
  company: z.string().min(1, 'Company is required').max(100, 'Company name too long'),
  role: z.string().min(1, 'Role is required').max(50, 'Role name too long'),
  round: z.number().int().positive().max(20, 'Round must be between 1 and 20'),
  scheduled_at: z.string().datetime().optional().nullable(),
});

export type CreateInterviewInput = z.infer<typeof createInterviewSchema>;

export const updateInterviewSchema = z.object({
  company: z.string().min(1).max(100).optional(),
  role: z.string().min(1).max(50).optional(),
  round: z.number().int().positive().max(20).optional(),
  status: interviewStatusSchema.optional(),
  scheduled_at: z.string().datetime().optional().nullable(),
  started_at: z.string().datetime().optional().nullable(),
  ended_at: z.string().datetime().optional().nullable(),
  duration: z.number().int().optional().nullable(),
  exit_warning_count: z.number().int().min(0).max(3).optional(),
});

export type UpdateInterviewInput = z.infer<typeof updateInterviewSchema>;

export const interviewIdSchema = z.object({
  id: z.string().uuid('Invalid interview ID'),
});

export type InterviewIdInput = z.infer<typeof interviewIdSchema>;
