import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const verifySchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

export type VerifyInput = z.infer<typeof verifySchema>;

export const updateUserSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email('Invalid email address').optional(),
  role: z.enum(['candidate', 'admin', 'super_admin']).optional(),
  image: z.string().url().optional().nullable(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const deleteUserSchema = z.object({
  id: z.string().uuid('Invalid user ID'),
});

export type DeleteUserInput = z.infer<typeof deleteUserSchema>;
