import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import type { Request } from "express";
import { prisma } from "../config/database";
import { cloudinary, configureCloudinary, isCloudinaryConfigured } from "../config/cloudinary";
import { getEnv } from "../config/env";
import { getPagination } from "../utils/pagination";
import { paginated } from "../utils/response";
import { HttpError } from "../utils/httpError";

export async function getProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      full_name: true,
      email: true,
      phone: true,
      avatar_url: true,
      auth_provider: true,
      bio: true,
      is_verified: true,
      role: true,
      created_at: true,
      updated_at: true,
    },
  });
  if (!user) {
    throw new HttpError(404, "User not found");
  }
  return user;
}

export async function updateProfile(
  userId: number,
  data: { full_name?: string; phone?: string; bio?: string; fcm_token?: string },
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      full_name: data.full_name,
      phone: data.phone,
      bio: data.bio,
      fcm_token: data.fcm_token,
    },
    select: {
      id: true,
      full_name: true,
      email: true,
      phone: true,
      avatar_url: true,
      bio: true,
      fcm_token: true,
      updated_at: true,
    },
  });
}

export async function anonymizeUser(userId: number): Promise<void> {
  const rounds = getEnv().BCRYPT_ROUNDS;
  const password_hash = await bcrypt.hash(randomUUID(), rounds);
  await prisma.refreshToken.deleteMany({ where: { user_id: userId } });
  await prisma.user.update({
    where: { id: userId },
    data: {
      email: `deleted_${userId}@deleted.com`,
      full_name: "",
      phone: null,
      bio: null,
      avatar_url: null,
      is_verified: false,
      password_hash,
      fcm_token: null,
    },
  });
}

export async function exportUserData(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      full_name: true,
      email: true,
      phone: true,
      avatar_url: true,
      auth_provider: true,
      bio: true,
      is_verified: true,
      role: true,
      created_at: true,
      updated_at: true,
      donations: {
        include: {
          payment: true,
          campaign: { select: { id: true, title: true } },
        },
      },
      payments: true,
      campaigns: { select: { id: true, title: true, status: true } },
      notifications: true,
    },
  });
  if (!user) {
    throw new HttpError(404, "User not found");
  }
  return user;
}

export async function setAvatarFromUpload(userId: number, imageUrl: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { avatar_url: true } });
  if (isCloudinaryConfigured() && user?.avatar_url?.includes("cloudinary.com")) {
    try {
      configureCloudinary();
      const match = /\/v\d+\/(.+)\.(jpg|jpeg|png|webp)/i.exec(user.avatar_url);
      const publicId = match?.[1]?.replace(/\.[^.]+$/, "");
      if (publicId) {
        await cloudinary.uploader.destroy(publicId);
      }
    } catch {
      // ignore delete errors
    }
  }
  await prisma.user.update({
    where: { id: userId },
    data: { avatar_url: imageUrl },
  });
}

export async function listUserDonations(req: Request, userId: number) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.donation.findMany({
      where: { donor_id: userId },
      skip,
      take: limit,
      orderBy: { donated_at: "desc" },
      include: {
        campaign: { select: { id: true, title: true, cover_image_url: true } },
        payment: { select: { id: true, status: true, provider: true, amount: true } },
      },
    }),
    prisma.donation.count({ where: { donor_id: userId } }),
  ]);
  return paginated(items, total, page, limit);
}

export async function listUserNotifications(req: Request, userId: number) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.notification.findMany({
      where: { user_id: userId },
      skip,
      take: limit,
      orderBy: { sent_at: "desc" },
    }),
    prisma.notification.count({ where: { user_id: userId } }),
  ]);
  return paginated(items, total, page, limit);
}

export async function markNotificationRead(userId: number, notificationId: number): Promise<void> {
  const n = await prisma.notification.findFirst({
    where: { id: notificationId, user_id: userId },
  });
  if (!n) {
    throw new HttpError(404, "Notification not found");
  }
  await prisma.notification.update({
    where: { id: notificationId },
    data: { is_read: true },
  });
}
