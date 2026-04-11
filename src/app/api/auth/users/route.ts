import { z } from "zod";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireSession, jsonError, jsonSuccess } from "~/lib/api-helpers";

export async function GET() {
  const session = await requireSession();

  const currentUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.id, session.user.id),
  });

  if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "super_admin")) {
    return jsonError("Unauthorized - Admin access required", 403);
  }

  const allUsers = await db.query.users.findMany({
    orderBy: [desc(users.created_at)],
  });

  return jsonSuccess(allUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    email_verified: u.email_verified,
    created_at: u.created_at,
  })));
}

const updateRoleSchema = z.object({
  userId: z.string(),
  role: z.enum(["candidate", "admin"]),
});

export async function PATCH(request: Request) {
  const session = await requireSession();

  const currentUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.id, session.user.id),
  });

  if (!currentUser) {
    return jsonError("Unauthorized", 403);
  }

  const userRole = currentUser.role || "candidate";
  if (userRole !== "admin" && userRole !== "super_admin") {
    return jsonError("Unauthorized - Admin access required", 403);
  }

  const body = await request.json();
  const parsed = updateRoleSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const { userId, role } = parsed.data;

  if (userId === currentUser.id) {
    return jsonError("Cannot change your own role", 400);
  }

  await db
    .update(users)
    .set({ role })
    .where(eq(users.id, userId));

  return jsonSuccess({ success: true, message: "User role updated" });
}

export async function DELETE(request: Request) {
  const session = await requireSession();

  const currentUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.id, session.user.id),
  });

  if (!currentUser || currentUser.role !== "super_admin") {
    return jsonError("Unauthorized - Super admin access required", 403);
  }

  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    return jsonError("userId required", 400);
  }

  if (userId === currentUser.id) {
    return jsonError("Cannot delete yourself", 400);
  }

  const targetUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.id, userId),
  });

  if (!targetUser) {
    return jsonError("User not found", 404);
  }

  if (targetUser.role === "super_admin") {
    return jsonError("Cannot delete another super admin", 400);
  }

  await db.delete(users).where(eq(users.id, userId));

  return jsonSuccess({ success: true, message: "User deleted" });
}