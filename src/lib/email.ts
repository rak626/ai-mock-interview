import { Resend } from "resend";
import { env } from "~/env";

let resendClient: Resend | null = null;

export function getResendClient(): Resend {
  if (!resendClient) {
    const apiKey = env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not configured");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
  try {
    const resend = getResendClient();
    const from = env.FROM_EMAIL || "onboarding@resend.dev";

    console.log("[Email] Sending to:", to);
    console.log("[Email] From:", from);
    console.log("[Email] Subject:", subject);

    const result = await resend.emails.send({
      from,
      to,
      subject,
      html,
    });

    console.log("[Email] Resend response:", result);
    return true;
  } catch (error) {
    console.error("[Email] Failed to send email:", error);
    if (error instanceof Error) {
      console.error("[Email] Error message:", error.message);
    }
    return false;
  }
}

export async function sendVerificationEmail(
  email: string,
  name: string,
  token: string
): Promise<boolean> {
  const appUrl = env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl}/verify-email?token=${token}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { color: #666; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Welcome to AI Mock Interview!</h2>
        <p>Hi ${name},</p>
        <p>Thanks for signing up! Please verify your email address to get started.</p>
        <a href="${verifyUrl}" class="button">Verify Email</a>
        <p>Or copy and paste this link into your browser:</p>
        <p>${verifyUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <div class="footer">
          <p>If you didn't sign up for this account, please ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: "Verify your email - AI Mock Interview",
    html,
  });
}

export async function sendWelcomeEmail(email: string, name: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Welcome to AI Mock Interview!</h2>
        <p>Hi ${name},</p>
        <p>Your email has been verified. You're now ready to start practicing for your technical interviews!</p>
        <p>Get started by creating your first mock interview:</p>
        <p>→ Go to your dashboard and click "New Interview"</p>
        <p>Best of luck with your interview preparation!</p>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: "Welcome to AI Mock Interview!",
    html,
  });
}