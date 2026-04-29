import nodemailer from "nodemailer";
import { getEnv } from "../config/env";

function getTransport() {
  const env = getEnv();
  if (!env.SMTP_HOST || !env.SMTP_PORT) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS,
          }
        : undefined,
  });
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const env = getEnv();
  const transport = getTransport();
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;
  const from = env.SMTP_FROM ?? "noreply@donation.app";
  if (!transport) {
    // eslint-disable-next-line no-console
    console.info(`[email:dev] Password reset for ${to}: ${resetUrl}`);
    return;
  }
  await transport.sendMail({
    from,
    to,
    subject: "Password reset",
    text: `Reset your password: ${resetUrl}`,
    html: `<p>Reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
  });
}
