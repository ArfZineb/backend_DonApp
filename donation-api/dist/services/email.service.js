"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../config/env");
function getTransport() {
    const env = (0, env_1.getEnv)();
    if (!env.SMTP_HOST || !env.SMTP_PORT) {
        return null;
    }
    return nodemailer_1.default.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: env.SMTP_USER && env.SMTP_PASS
            ? {
                user: env.SMTP_USER,
                pass: env.SMTP_PASS,
            }
            : undefined,
    });
}
async function sendPasswordResetEmail(to, token) {
    const env = (0, env_1.getEnv)();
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
//# sourceMappingURL=email.service.js.map