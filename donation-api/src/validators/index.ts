import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(1).max(120),
  phone: z.string().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export const oauthSchema = z.object({
  idToken: z.string().min(10),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8),
});

export const updateProfileSchema = z.object({
  full_name: z.string().min(1).max(120).optional(),
  phone: z.string().max(30).optional(),
  bio: z.string().max(5000).optional(),
  fcm_token: z.string().max(500).optional(),
});

export const createCampaignSchema = z.object({
  category_id: z.number().int().positive(),
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  goal_amount: z.number().positive(),
  deadline: z.string().min(1),
});

export const updateCampaignSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  goal_amount: z.number().positive().optional(),
  deadline: z.string().min(1).optional(),
  status: z.enum(["draft", "pending", "active", "closed", "rejected"]).optional(),
});

export const campaignUpdateSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  media_url: z.string().max(500).optional(),
});

export const commentSchema = z.object({
  content: z.string().min(1).max(5000),
});

export const reportSchema = z.object({
  reason: z.enum(["fraud", "inappropriate", "spam", "other"]),
});

export const createDonationSchema = z
  .object({
    campaign_id: z.number().int().positive(),
    amount: z.number().positive(),
    is_anonymous: z.boolean().optional().default(false),
    is_recurring: z.boolean().optional().default(false),
    message: z.string().max(5000).optional(),
    provider: z.enum(["stripe", "paypal"]),
    frequency: z.enum(["monthly", "quarterly", "annually"]).optional(),
  })
  .refine((val) => !val.is_recurring || Boolean(val.frequency), {
    message: "frequency is required when is_recurring is true",
    path: ["frequency"],
  });

export const stripeIntentSchema = z.object({
  paymentId: z.number().int().positive(),
});

export const paypalOrderSchema = z.object({
  paymentId: z.number().int().positive(),
});

export const createCategorySchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/),
  icon_url: z.string().url().max(500).optional(),
});

export const adminCampaignStatusSchema = z.object({
  status: z.enum(["draft", "pending", "active", "closed", "rejected"]),
});

export const adminReportStatusSchema = z.object({
  status: z.enum(["open", "reviewed", "dismissed"]),
});
