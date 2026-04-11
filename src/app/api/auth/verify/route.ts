import { z } from "zod";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { sendWelcomeEmail } from "~/lib/email";
import { jsonError, jsonSuccess } from "~/lib/api-helpers";

const verifySchema = z.object({
  token: z.string(),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = verifySchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const { token } = parsed.data;

  const user = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.verification_token, token),
  });

  if (!user) {
    return jsonError("Invalid verification token", 400);
  }

  await db
    .update(users)
    .set({
      email_verified: new Date(),
      verification_token: null,
    })
    .where(eq(users.id, user.id));

  await sendWelcomeEmail(user.email, user.name || "User");

  return jsonSuccess({ success: true, message: "Email verified successfully!" });
}