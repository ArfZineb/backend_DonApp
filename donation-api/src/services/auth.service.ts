import type { AuthProvider, UserRole } from "@prisma/client";
import bcrypt from "bcrypt";
import { getAuth } from "firebase-admin/auth";
import { randomUUID } from "node:crypto";
import { getFirebaseApp, isFirebaseConfigured } from "../config/firebase";
import { prisma } from "../config/database";
import { getEnv } from "../config/env";
import type { JwtPayload } from "../types";
import { HttpError } from "../utils/httpError";
import { decodeRefreshExpiry, signAccessToken } from "../utils/tokens";
import { sendPasswordResetEmail } from "./email.service";

async function hashPassword(plain: string): Promise<string> {
  const rounds = getEnv().BCRYPT_ROUNDS;
  return bcrypt.hash(plain, rounds);
}

async function issueTokenPair(userId: number, email: string, role: UserRole) {
  const payload: JwtPayload = { userId, email, role };
  const accessToken = signAccessToken(payload);
  const refreshToken = randomUUID() + randomUUID();
  const expiresAt = decodeRefreshExpiry();
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      user_id: userId,
      expires_at: expiresAt,
    },
  });
  return { accessToken, refreshToken, expiresAt };
}

export async function registerUser(input: {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new HttpError(409, "Email already registered");
  }
  const password_hash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      full_name: input.full_name,
      password_hash,
      phone: input.phone,
      auth_provider: "email",
    },
  });
  const tokens = await issueTokenPair(user.id, user.email, user.role);
  return { user, ...tokens };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || user.is_banned) {
    throw new HttpError(401, "Invalid credentials");
  }
  if (user.auth_provider !== "email") {
    throw new HttpError(400, "Use social login for this account");
  }
  const ok = await bcrypt.compare(input.password, user.password_hash);
  if (!ok) {
    throw new HttpError(401, "Invalid credentials");
  }
  const tokens = await issueTokenPair(user.id, user.email, user.role);
  return { user, ...tokens };
}

export async function refreshSession(refreshToken: string) {
  const record = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!record || record.expires_at < new Date()) {
    throw new HttpError(401, "Invalid refresh token");
  }
  const user = await prisma.user.findUnique({ where: { id: record.user_id } });
  if (!user || user.is_banned) {
    throw new HttpError(401, "Invalid refresh token");
  }
  await prisma.refreshToken.delete({ where: { id: record.id } });
  const tokens = await issueTokenPair(user.id, user.email, user.role);
  return { user, ...tokens };
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
}

export async function oauthWithFirebase(idToken: string, provider: AuthProvider) {
  if (!isFirebaseConfigured()) {
    throw new HttpError(503, "OAuth is not configured");
  }
  getFirebaseApp();
  const decoded = await getAuth().verifyIdToken(idToken);
  const email = decoded.email;
  if (!email) {
    throw new HttpError(400, "Email not available from provider");
  }
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const randomPass = await hashPassword(randomUUID());
    user = await prisma.user.create({
      data: {
        email,
        full_name: decoded.name ?? email.split("@")[0] ?? "User",
        password_hash: randomPass,
        auth_provider: provider,
        avatar_url: decoded.picture ?? undefined,
        is_verified: false,
      },
    });
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        auth_provider: provider,
        avatar_url: user.avatar_url ?? decoded.picture ?? undefined,
      },
    });
  }
  if (user.is_banned) {
    throw new HttpError(403, "Account suspended");
  }
  const tokens = await issueTokenPair(user.id, user.email, user.role);
  return { user, ...tokens };
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.auth_provider !== "email") {
    return;
  }
  const token = randomUUID() + randomUUID();
  const expires_at = new Date(Date.now() + 60 * 60 * 1000);
  await prisma.passwordResetToken.create({
    data: { token, user_id: user.id, expires_at },
  });
  await sendPasswordResetEmail(email, token);
}

export async function resetPasswordWithToken(token: string, newPassword: string): Promise<void> {
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record || record.expires_at < new Date()) {
    throw new HttpError(400, "Invalid or expired reset token");
  }
  const password_hash = await hashPassword(newPassword);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.user_id },
      data: { password_hash },
    }),
    prisma.passwordResetToken.delete({ where: { id: record.id } }),
  ]);
}
