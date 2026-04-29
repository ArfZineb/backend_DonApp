import type { NotificationType } from "@prisma/client";
export interface PushPayload {
    userId: number;
    type: NotificationType;
    title: string;
    body: string;
    fcmToken?: string | null;
}
export declare function sendPushAndPersist(payload: PushPayload): Promise<void>;
