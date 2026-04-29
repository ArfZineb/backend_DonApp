import type { Request } from "express";
export declare function getProfile(userId: number): Promise<{
    id: number;
    full_name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    auth_provider: import("@prisma/client").$Enums.AuthProvider;
    bio: string | null;
    is_verified: boolean;
    role: import("@prisma/client").$Enums.UserRole;
    created_at: Date;
    updated_at: Date;
}>;
export declare function updateProfile(userId: number, data: {
    full_name?: string;
    phone?: string;
    bio?: string;
    fcm_token?: string;
}): Promise<{
    id: number;
    full_name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    bio: string | null;
    fcm_token: string | null;
    updated_at: Date;
}>;
export declare function anonymizeUser(userId: number): Promise<void>;
export declare function exportUserData(userId: number): Promise<{
    id: number;
    full_name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    auth_provider: import("@prisma/client").$Enums.AuthProvider;
    bio: string | null;
    is_verified: boolean;
    role: import("@prisma/client").$Enums.UserRole;
    created_at: Date;
    updated_at: Date;
    donations: ({
        campaign: {
            id: number;
            title: string;
        };
        payment: {
            id: number;
            status: import("@prisma/client").$Enums.PaymentStatus;
            amount: import("@prisma/client-runtime-utils").Decimal;
            user_id: number;
            provider: import("@prisma/client").$Enums.PaymentProvider;
            transaction_id: string;
            currency: string;
            receipt_url: string | null;
            processed_at: Date;
        };
    } & {
        id: number;
        donor_id: number;
        campaign_id: number;
        payment_id: number;
        amount: import("@prisma/client-runtime-utils").Decimal;
        is_anonymous: boolean;
        is_recurring: boolean;
        message: string | null;
        donated_at: Date;
    })[];
    campaigns: {
        id: number;
        title: string;
        status: import("@prisma/client").$Enums.CampaignStatus;
    }[];
    notifications: {
        id: number;
        title: string;
        user_id: number;
        type: import("@prisma/client").$Enums.NotificationType;
        body: string;
        is_read: boolean;
        sent_at: Date;
    }[];
    payments: {
        id: number;
        status: import("@prisma/client").$Enums.PaymentStatus;
        amount: import("@prisma/client-runtime-utils").Decimal;
        user_id: number;
        provider: import("@prisma/client").$Enums.PaymentProvider;
        transaction_id: string;
        currency: string;
        receipt_url: string | null;
        processed_at: Date;
    }[];
}>;
export declare function setAvatarFromUpload(userId: number, imageUrl: string): Promise<void>;
export declare function listUserDonations(req: Request, userId: number): Promise<import("../types").PaginatedResult<{
    campaign: {
        id: number;
        title: string;
        cover_image_url: string | null;
    };
    payment: {
        id: number;
        status: import("@prisma/client").$Enums.PaymentStatus;
        amount: import("@prisma/client-runtime-utils").Decimal;
        provider: import("@prisma/client").$Enums.PaymentProvider;
    };
} & {
    id: number;
    donor_id: number;
    campaign_id: number;
    payment_id: number;
    amount: import("@prisma/client-runtime-utils").Decimal;
    is_anonymous: boolean;
    is_recurring: boolean;
    message: string | null;
    donated_at: Date;
}>>;
export declare function listUserNotifications(req: Request, userId: number): Promise<import("../types").PaginatedResult<{
    id: number;
    title: string;
    user_id: number;
    type: import("@prisma/client").$Enums.NotificationType;
    body: string;
    is_read: boolean;
    sent_at: Date;
}>>;
export declare function markNotificationRead(userId: number, notificationId: number): Promise<void>;
