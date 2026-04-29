import type { NotificationType } from "@prisma/client";
import { getFirebaseApp, isFirebaseConfigured } from "../config/firebase";
import { prisma } from "../config/database";
export interface PushPayload {
  userId: number;
  type: NotificationType;
  title: string;
  body: string;
  fcmToken?: string | null;
}

export async function sendPushAndPersist(payload: PushPayload): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { fcm_token: true },
  });
  const token = payload.fcmToken ?? user?.fcm_token;
  await prisma.notification.create({
    data: {
      user_id: payload.userId,
      type: payload.type,
      title: payload.title,
      body: payload.body,
    },
  });
  if (!token) {
    return;
  }
  if (!isFirebaseConfigured()) {
    return;
  }
  try {
    const app = getFirebaseApp();
    await app.messaging().send({
      token,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: {
        type: payload.type,
      },
    });
  } catch {
    // FCM failures should not break payment flow
  }
}
