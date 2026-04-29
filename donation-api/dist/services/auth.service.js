"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.refreshSession = refreshSession;
exports.logoutUser = logoutUser;
exports.oauthWithFirebase = oauthWithFirebase;
exports.requestPasswordReset = requestPasswordReset;
exports.resetPasswordWithToken = resetPasswordWithToken;
const bcrypt_1 = __importDefault(require("bcrypt"));
const auth_1 = require("firebase-admin/auth");
const node_crypto_1 = require("node:crypto");
const firebase_1 = require("../config/firebase");
const database_1 = require("../config/database");
const env_1 = require("../config/env");
const httpError_1 = require("../utils/httpError");
const tokens_1 = require("../utils/tokens");
const email_service_1 = require("./email.service");
async function hashPassword(plain) {
    const rounds = (0, env_1.getEnv)().BCRYPT_ROUNDS;
    return bcrypt_1.default.hash(plain, rounds);
}
async function issueTokenPair(userId, email, role) {
    const payload = { userId, email, role };
    const accessToken = (0, tokens_1.signAccessToken)(payload);
    const refreshToken = (0, node_crypto_1.randomUUID)() + (0, node_crypto_1.randomUUID)();
    const expiresAt = (0, tokens_1.decodeRefreshExpiry)();
    await database_1.prisma.refreshToken.create({
        data: {
            token: refreshToken,
            user_id: userId,
            expires_at: expiresAt,
        },
    });
    return { accessToken, refreshToken, expiresAt };
}
async function registerUser(input) {
    const existing = await database_1.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
        throw new httpError_1.HttpError(409, "Email already registered");
    }
    const password_hash = await hashPassword(input.password);
    const user = await database_1.prisma.user.create({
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
async function loginUser(input) {
    const user = await database_1.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || user.is_banned) {
        throw new httpError_1.HttpError(401, "Invalid credentials");
    }
    if (user.auth_provider !== "email") {
        throw new httpError_1.HttpError(400, "Use social login for this account");
    }
    const ok = await bcrypt_1.default.compare(input.password, user.password_hash);
    if (!ok) {
        throw new httpError_1.HttpError(401, "Invalid credentials");
    }
    const tokens = await issueTokenPair(user.id, user.email, user.role);
    return { user, ...tokens };
}
async function refreshSession(refreshToken) {
    const record = await database_1.prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!record || record.expires_at < new Date()) {
        throw new httpError_1.HttpError(401, "Invalid refresh token");
    }
    const user = await database_1.prisma.user.findUnique({ where: { id: record.user_id } });
    if (!user || user.is_banned) {
        throw new httpError_1.HttpError(401, "Invalid refresh token");
    }
    await database_1.prisma.refreshToken.delete({ where: { id: record.id } });
    const tokens = await issueTokenPair(user.id, user.email, user.role);
    return { user, ...tokens };
}
async function logoutUser(refreshToken) {
    await database_1.prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
}
async function oauthWithFirebase(idToken, provider) {
    if (!(0, firebase_1.isFirebaseConfigured)()) {
        throw new httpError_1.HttpError(503, "OAuth is not configured");
    }
    (0, firebase_1.getFirebaseApp)();
    const decoded = await (0, auth_1.getAuth)().verifyIdToken(idToken);
    const email = decoded.email;
    if (!email) {
        throw new httpError_1.HttpError(400, "Email not available from provider");
    }
    let user = await database_1.prisma.user.findUnique({ where: { email } });
    if (!user) {
        const randomPass = await hashPassword((0, node_crypto_1.randomUUID)());
        user = await database_1.prisma.user.create({
            data: {
                email,
                full_name: decoded.name ?? email.split("@")[0] ?? "User",
                password_hash: randomPass,
                auth_provider: provider,
                avatar_url: decoded.picture ?? undefined,
                is_verified: false,
            },
        });
    }
    else {
        user = await database_1.prisma.user.update({
            where: { id: user.id },
            data: {
                auth_provider: provider,
                avatar_url: user.avatar_url ?? decoded.picture ?? undefined,
            },
        });
    }
    if (user.is_banned) {
        throw new httpError_1.HttpError(403, "Account suspended");
    }
    const tokens = await issueTokenPair(user.id, user.email, user.role);
    return { user, ...tokens };
}
async function requestPasswordReset(email) {
    const user = await database_1.prisma.user.findUnique({ where: { email } });
    if (!user || user.auth_provider !== "email") {
        return;
    }
    const token = (0, node_crypto_1.randomUUID)() + (0, node_crypto_1.randomUUID)();
    const expires_at = new Date(Date.now() + 60 * 60 * 1000);
    await database_1.prisma.passwordResetToken.create({
        data: { token, user_id: user.id, expires_at },
    });
    await (0, email_service_1.sendPasswordResetEmail)(email, token);
}
async function resetPasswordWithToken(token, newPassword) {
    const record = await database_1.prisma.passwordResetToken.findUnique({ where: { token } });
    if (!record || record.expires_at < new Date()) {
        throw new httpError_1.HttpError(400, "Invalid or expired reset token");
    }
    const password_hash = await hashPassword(newPassword);
    await database_1.prisma.$transaction([
        database_1.prisma.user.update({
            where: { id: record.user_id },
            data: { password_hash },
        }),
        database_1.prisma.passwordResetToken.delete({ where: { id: record.id } }),
    ]);
}
//# sourceMappingURL=auth.service.js.map