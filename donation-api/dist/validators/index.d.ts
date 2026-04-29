import { z } from "zod";
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    full_name: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const refreshSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, z.core.$strip>;
export declare const oauthSchema: z.ZodObject<{
    idToken: z.ZodString;
}, z.core.$strip>;
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, z.core.$strip>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const updateProfileSchema: z.ZodObject<{
    full_name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    bio: z.ZodOptional<z.ZodString>;
    fcm_token: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const createCampaignSchema: z.ZodObject<{
    category_id: z.ZodNumber;
    title: z.ZodString;
    description: z.ZodString;
    goal_amount: z.ZodNumber;
    deadline: z.ZodString;
}, z.core.$strip>;
export declare const updateCampaignSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    goal_amount: z.ZodOptional<z.ZodNumber>;
    deadline: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<{
        draft: "draft";
        pending: "pending";
        active: "active";
        closed: "closed";
        rejected: "rejected";
    }>>;
}, z.core.$strip>;
export declare const campaignUpdateSchema: z.ZodObject<{
    title: z.ZodString;
    content: z.ZodString;
    media_url: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const commentSchema: z.ZodObject<{
    content: z.ZodString;
}, z.core.$strip>;
export declare const reportSchema: z.ZodObject<{
    reason: z.ZodEnum<{
        other: "other";
        fraud: "fraud";
        inappropriate: "inappropriate";
        spam: "spam";
    }>;
}, z.core.$strip>;
export declare const createDonationSchema: z.ZodObject<{
    campaign_id: z.ZodNumber;
    amount: z.ZodNumber;
    is_anonymous: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    is_recurring: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    message: z.ZodOptional<z.ZodString>;
    provider: z.ZodEnum<{
        stripe: "stripe";
        paypal: "paypal";
    }>;
    frequency: z.ZodOptional<z.ZodEnum<{
        monthly: "monthly";
        quarterly: "quarterly";
        annually: "annually";
    }>>;
}, z.core.$strip>;
export declare const stripeIntentSchema: z.ZodObject<{
    paymentId: z.ZodNumber;
}, z.core.$strip>;
export declare const paypalOrderSchema: z.ZodObject<{
    paymentId: z.ZodNumber;
}, z.core.$strip>;
export declare const createCategorySchema: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodString;
    icon_url: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const adminCampaignStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        draft: "draft";
        pending: "pending";
        active: "active";
        closed: "closed";
        rejected: "rejected";
    }>;
}, z.core.$strip>;
export declare const adminReportStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        open: "open";
        reviewed: "reviewed";
        dismissed: "dismissed";
    }>;
}, z.core.$strip>;
