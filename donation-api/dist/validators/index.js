"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminReportStatusSchema = exports.adminCampaignStatusSchema = exports.createCategorySchema = exports.paypalOrderSchema = exports.stripeIntentSchema = exports.createDonationSchema = exports.reportSchema = exports.commentSchema = exports.campaignUpdateSchema = exports.updateCampaignSchema = exports.createCampaignSchema = exports.updateProfileSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.oauthSchema = exports.refreshSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8),
    full_name: zod_1.z.string().min(1).max(120),
    phone: zod_1.z.string().max(30).optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(1),
});
exports.refreshSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(10),
});
exports.oauthSchema = zod_1.z.object({
    idToken: zod_1.z.string().min(10),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(10),
    password: zod_1.z.string().min(8),
});
exports.updateProfileSchema = zod_1.z.object({
    full_name: zod_1.z.string().min(1).max(120).optional(),
    phone: zod_1.z.string().max(30).optional(),
    bio: zod_1.z.string().max(5000).optional(),
    fcm_token: zod_1.z.string().max(500).optional(),
});
exports.createCampaignSchema = zod_1.z.object({
    category_id: zod_1.z.number().int().positive(),
    title: zod_1.z.string().min(1).max(200),
    description: zod_1.z.string().min(1),
    goal_amount: zod_1.z.number().positive(),
    deadline: zod_1.z.string().min(1),
});
exports.updateCampaignSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(200).optional(),
    description: zod_1.z.string().min(1).optional(),
    goal_amount: zod_1.z.number().positive().optional(),
    deadline: zod_1.z.string().min(1).optional(),
    status: zod_1.z.enum(["draft", "pending", "active", "closed", "rejected"]).optional(),
});
exports.campaignUpdateSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(200),
    content: zod_1.z.string().min(1),
    media_url: zod_1.z.string().max(500).optional(),
});
exports.commentSchema = zod_1.z.object({
    content: zod_1.z.string().min(1).max(5000),
});
exports.reportSchema = zod_1.z.object({
    reason: zod_1.z.enum(["fraud", "inappropriate", "spam", "other"]),
});
exports.createDonationSchema = zod_1.z
    .object({
    campaign_id: zod_1.z.number().int().positive(),
    amount: zod_1.z.number().positive(),
    is_anonymous: zod_1.z.boolean().optional().default(false),
    is_recurring: zod_1.z.boolean().optional().default(false),
    message: zod_1.z.string().max(5000).optional(),
    provider: zod_1.z.enum(["stripe", "paypal"]),
    frequency: zod_1.z.enum(["monthly", "quarterly", "annually"]).optional(),
})
    .refine((val) => !val.is_recurring || Boolean(val.frequency), {
    message: "frequency is required when is_recurring is true",
    path: ["frequency"],
});
exports.stripeIntentSchema = zod_1.z.object({
    paymentId: zod_1.z.number().int().positive(),
});
exports.paypalOrderSchema = zod_1.z.object({
    paymentId: zod_1.z.number().int().positive(),
});
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(80),
    slug: zod_1.z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
    icon_url: zod_1.z.string().url().max(500).optional(),
});
exports.adminCampaignStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(["draft", "pending", "active", "closed", "rejected"]),
});
exports.adminReportStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(["open", "reviewed", "dismissed"]),
});
//# sourceMappingURL=index.js.map