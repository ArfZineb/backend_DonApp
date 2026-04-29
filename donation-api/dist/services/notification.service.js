"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPushAndPersist = sendPushAndPersist;
const firebase_1 = require("../config/firebase");
const database_1 = require("../config/database");
async function sendPushAndPersist(payload) {
    const user = await database_1.prisma.user.findUnique({
        where: { id: payload.userId },
        select: { fcm_token: true },
    });
    const token = payload.fcmToken ?? user?.fcm_token;
    await database_1.prisma.notification.create({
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
    if (!(0, firebase_1.isFirebaseConfigured)()) {
        return;
    }
    try {
        const app = (0, firebase_1.getFirebaseApp)();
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
    }
    catch {
        // FCM failures should not break payment flow
    }
}
//# sourceMappingURL=notification.service.js.map