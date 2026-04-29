"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
exports.updateProfile = updateProfile;
exports.anonymizeUser = anonymizeUser;
exports.exportUserData = exportUserData;
exports.setAvatarFromUpload = setAvatarFromUpload;
exports.listUserDonations = listUserDonations;
exports.listUserNotifications = listUserNotifications;
exports.markNotificationRead = markNotificationRead;
const bcrypt_1 = __importDefault(require("bcrypt"));
const node_crypto_1 = require("node:crypto");
const database_1 = require("../config/database");
const cloudinary_1 = require("../config/cloudinary");
const env_1 = require("../config/env");
const pagination_1 = require("../utils/pagination");
const response_1 = require("../utils/response");
const httpError_1 = require("../utils/httpError");
async function getProfile(userId) {
    const user = await database_1.prisma.user.findUnique({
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
        throw new httpError_1.HttpError(404, "User not found");
    }
    return user;
}
async function updateProfile(userId, data) {
    return database_1.prisma.user.update({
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
async function anonymizeUser(userId) {
    const rounds = (0, env_1.getEnv)().BCRYPT_ROUNDS;
    const password_hash = await bcrypt_1.default.hash((0, node_crypto_1.randomUUID)(), rounds);
    await database_1.prisma.refreshToken.deleteMany({ where: { user_id: userId } });
    await database_1.prisma.user.update({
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
async function exportUserData(userId) {
    const user = await database_1.prisma.user.findUnique({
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
        throw new httpError_1.HttpError(404, "User not found");
    }
    return user;
}
async function setAvatarFromUpload(userId, imageUrl) {
    const user = await database_1.prisma.user.findUnique({ where: { id: userId }, select: { avatar_url: true } });
    if ((0, cloudinary_1.isCloudinaryConfigured)() && user?.avatar_url?.includes("cloudinary.com")) {
        try {
            (0, cloudinary_1.configureCloudinary)();
            const match = /\/v\d+\/(.+)\.(jpg|jpeg|png|webp)/i.exec(user.avatar_url);
            const publicId = match?.[1]?.replace(/\.[^.]+$/, "");
            if (publicId) {
                await cloudinary_1.cloudinary.uploader.destroy(publicId);
            }
        }
        catch {
            // ignore delete errors
        }
    }
    await database_1.prisma.user.update({
        where: { id: userId },
        data: { avatar_url: imageUrl },
    });
}
async function listUserDonations(req, userId) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.donation.findMany({
            where: { donor_id: userId },
            skip,
            take: limit,
            orderBy: { donated_at: "desc" },
            include: {
                campaign: { select: { id: true, title: true, cover_image_url: true } },
                payment: { select: { id: true, status: true, provider: true, amount: true } },
            },
        }),
        database_1.prisma.donation.count({ where: { donor_id: userId } }),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function listUserNotifications(req, userId) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.notification.findMany({
            where: { user_id: userId },
            skip,
            take: limit,
            orderBy: { sent_at: "desc" },
        }),
        database_1.prisma.notification.count({ where: { user_id: userId } }),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function markNotificationRead(userId, notificationId) {
    const n = await database_1.prisma.notification.findFirst({
        where: { id: notificationId, user_id: userId },
    });
    if (!n) {
        throw new httpError_1.HttpError(404, "Notification not found");
    }
    await database_1.prisma.notification.update({
        where: { id: notificationId },
        data: { is_read: true },
    });
}
//# sourceMappingURL=user.service.js.map