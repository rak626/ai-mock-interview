import { z } from "zod";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { eq } from "drizzle-orm";
import { sendVerificationEmail } from "~/lib/email";
import { jsonError, jsonSuccess } from "~/lib/api-helpers";

const registerSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message || "Validation failed", 400);
  }

  const { name, email, password } = parsed.data;

  const existingUser = await db.query.users.findFirst({
    where: (users, { eq }) => eq(users.email, email.toLowerCase()),
  });

  if (existingUser) {
    return jsonError("Email already registered", 400);
  }

  const password_hash = await bcrypt.hash(password, 10);
  const verification_token = uuidv4();

  const [newUser] = await db.insert(users).values({
    name,
    email: email.toLowerCase(),
    password_hash,
    role: "candidate",
    verification_token,
    email_verified: null,
  }).returning();

  if (!newUser) {
    return jsonError("Failed to create user", 500);
  }

  const emailSent = await sendVerificationEmail(email, name, verification_token);
  if (!emailSent) {
    await db.delete(users).where(eq(users.id, newUser.id));
    return jsonError("Failed to send verification email. Please try again.", 500);
  }

  return jsonSuccess({
    success: true,
    message: "Registration successful. Please check your email to verify your account.",
    userId: newUser.id,
  }, 201);
}