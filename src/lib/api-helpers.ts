import { auth } from "~/server/auth";
import { db } from "~/server/db";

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
    throw new Error("Unauthorized");
  }
  return session;
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function jsonSuccess<T>(data: T, status = 200) {
  return Response.json(data, { status });
}