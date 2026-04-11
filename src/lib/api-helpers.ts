import { z } from 'zod';
import { NextResponse } from 'next/server';
import { auth } from '~/server/auth';

export async function getSession() {
  const session = await auth();
  if (!session?.user) {
    return null;
  }
  return session;
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

export function jsonError(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status });
}

export function jsonSuccess<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status });
}

export async function validateRequest<T extends z.ZodSchema>(
  request: Request,
  schema: T,
  target: 'body' | 'query' = 'body'
): Promise<{ success: true; data: z.infer<T> } | { success: false; error: string }> {
  try {
    let data: unknown;

    if (target === 'body') {
      data = await request.json();
    } else {
      const url = new URL(request.url);
      data = Object.fromEntries(url.searchParams);
    }

    const result = schema.safeParse(data);

    if (!result.success) {
      return {
        success: false,
        error: result.error.errors[0]?.message || 'Validation failed',
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { success: false, error: 'Invalid JSON in request body' };
    }
    return { success: false, error: 'Validation error' };
  }
}

export function createApiResponse<T>(
  data: T | null,
  error: string | null,
  status: number = 200
) {
  return NextResponse.json(
    {
      success: error === null,
      ...(error === null ? { data } : { error }),
    },
    { status: error ? 400 : status }
  );
}
