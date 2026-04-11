import { z } from "zod";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { users } from "~/server/db/schema";
import { eq, and, ne } from "drizzle-orm";
import { sendVerificationEmail, sendWelcomeEmail } from "~/lib/email";

export const authRouter = createTRPCRouter({
  register: publicProcedure
    .input(z.object({
      name: z.string().min(1).max(255),
      email: z.string().email(),
      password: z.string().min(6).max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      const existingUser = await ctx.db.query.users.findFirst({
        where: eq(users.email, input.email.toLowerCase()),
      });

      if (existingUser) {
        throw new Error("Email already registered");
      }

      const passwordHash = await bcrypt.hash(input.password, 10);
      const verificationToken = uuidv4();

      const [newUser] = await ctx.db.insert(users).values({
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash,
        role: "candidate",
        verificationToken,
        emailVerified: null,
      }).returning();

      if (!newUser) {
        throw new Error("Failed to create user");
      }

      const emailSent = await sendVerificationEmail(input.email, input.name, verificationToken);
      if (!emailSent) {
        await ctx.db.delete(users).where(eq(users.id, newUser.id));
        throw new Error("Failed to send verification email. Please try again.");
      }

      return {
        success: true,
        message: "Registration successful. Please check your email to verify your account.",
        userId: newUser.id,
      };
    }),

  verifyEmail: publicProcedure
    .input(z.object({
      token: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.query.users.findFirst({
        where: eq(users.verificationToken, input.token),
      });

      if (!user) {
        throw new Error("Invalid verification token");
      }

      await ctx.db
        .update(users)
        .set({
          emailVerified: new Date(),
          verificationToken: null,
        })
        .where(eq(users.id, user.id));

      await sendWelcomeEmail(user.email, user.name || "User");

      return { success: true, message: "Email verified successfully!" };
    }),

  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.session.user.id),
    });

    if (!user) {
      throw new Error("User not found");
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    };
  }),

  getAllUsers: protectedProcedure.query(async ({ ctx }) => {
    const currentUser = await ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.session.user.id),
    });

    if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "super_admin")) {
      throw new Error("Unauthorized - Admin access required");
    }

    const allUsers = await ctx.db.query.users.findMany({
      orderBy: (users, { desc }) => [desc(users.createdAt)],
    });

    return allUsers.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      emailVerified: u.emailVerified,
      createdAt: u.createdAt,
    }));
  }),

  updateUserRole: protectedProcedure
    .input(z.object({
      userId: z.string(),
      role: z.enum(["candidate", "admin"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const currentUser = await ctx.db.query.users.findFirst({
        where: eq(users.id, ctx.session.user.id),
      });

      if (!currentUser) {
        throw new Error("Unauthorized");
      }

      const userRole = currentUser.role || "candidate";
      if (userRole !== "admin" && userRole !== "super_admin") {
        throw new Error("Unauthorized - Admin access required");
      }

      if (input.userId === currentUser.id) {
        throw new Error("Cannot change your own role");
      }

      await ctx.db
        .update(users)
        .set({ role: input.role })
        .where(eq(users.id, input.userId));

      return { success: true, message: "User role updated" };
    }),

  deleteUser: protectedProcedure
    .input(z.object({
      userId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const currentUser = await ctx.db.query.users.findFirst({
        where: eq(users.id, ctx.session.user.id),
      });

      if (!currentUser || currentUser.role !== "super_admin") {
        throw new Error("Unauthorized - Super admin access required");
      }

      if (input.userId === currentUser.id) {
        throw new Error("Cannot delete yourself");
      }

      const targetUser = await ctx.db.query.users.findFirst({
        where: eq(users.id, input.userId),
      });

      if (!targetUser) {
        throw new Error("User not found");
      }

      if (targetUser.role === "super_admin") {
        throw new Error("Cannot delete another super admin");
      }

      await ctx.db.delete(users).where(eq(users.id, input.userId));

      return { success: true, message: "User deleted" };
    }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const currentUser = await ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.session.user.id),
    });

    if (!currentUser || (currentUser.role !== "admin" && currentUser.role !== "super_admin")) {
      throw new Error("Unauthorized - Admin access required");
    }

    const allUsers = await ctx.db.select().from(users);
    const allInterviews = await ctx.db.select().from(ctx.db._.schema?.interviews ?? Object.assign({}, require("~/server/db/schema").interviews) as any);

    const candidates = allUsers.filter(u => u.role === "candidate").length;
    const admins = allUsers.filter(u => u.role === "admin" || u.role === "super_admin").length;
    const verifiedEmails = allUsers.filter(u => u.emailVerified !== null).length;

    return {
      totalUsers: allUsers.length,
      candidates,
      admins,
      verifiedEmails,
    };
  }),
});