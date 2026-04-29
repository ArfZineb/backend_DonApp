import type { CampaignStatus } from "@prisma/client";
import { Prisma } from "@prisma/client";
import type { Request } from "express";
export declare function listActiveCampaigns(req: Request): Promise<import("../types").PaginatedResult<{
    creator: {
        id: number;
        full_name: string;
        avatar_url: string | null;
    };
    category: {
        name: string;
        id: number;
        slug: string;
    };
} & {
    id: number;
    is_verified: boolean;
    created_at: Date;
    updated_at: Date;
    creator_id: number;
    category_id: number;
    title: string;
    description: string;
    goal_amount: Prisma.Decimal;
    raised_amount: Prisma.Decimal;
    cover_image_url: string | null;
    status: import("@prisma/client").$Enums.CampaignStatus;
    deadline: Date;
}>>;
export declare function createCampaign(creatorId: number, data: {
    category_id: number;
    title: string;
    description: string;
    goal_amount: number;
    deadline: string;
}): Promise<{
    category: {
        name: string;
        id: number;
        slug: string;
        icon_url: string | null;
    };
} & {
    id: number;
    is_verified: boolean;
    created_at: Date;
    updated_at: Date;
    creator_id: number;
    category_id: number;
    title: string;
    description: string;
    goal_amount: Prisma.Decimal;
    raised_amount: Prisma.Decimal;
    cover_image_url: string | null;
    status: import("@prisma/client").$Enums.CampaignStatus;
    deadline: Date;
}>;
export declare function getCampaignById(id: number, viewerUserId?: number, viewerRole?: string): Promise<{
    creator: {
        id: number;
        full_name: string;
        avatar_url: string | null;
        bio: string | null;
        is_verified: boolean;
    };
    category: {
        name: string;
        id: number;
        slug: string;
        icon_url: string | null;
    };
} & {
    id: number;
    is_verified: boolean;
    created_at: Date;
    updated_at: Date;
    creator_id: number;
    category_id: number;
    title: string;
    description: string;
    goal_amount: Prisma.Decimal;
    raised_amount: Prisma.Decimal;
    cover_image_url: string | null;
    status: import("@prisma/client").$Enums.CampaignStatus;
    deadline: Date;
}>;
export declare function updateCampaign(campaignId: number, data: Partial<{
    title: string;
    description: string;
    goal_amount: number;
    deadline: string;
    status: CampaignStatus;
    cover_image_url: string | null;
}>): Promise<{
    category: {
        name: string;
        id: number;
        slug: string;
        icon_url: string | null;
    };
} & {
    id: number;
    is_verified: boolean;
    created_at: Date;
    updated_at: Date;
    creator_id: number;
    category_id: number;
    title: string;
    description: string;
    goal_amount: Prisma.Decimal;
    raised_amount: Prisma.Decimal;
    cover_image_url: string | null;
    status: import("@prisma/client").$Enums.CampaignStatus;
    deadline: Date;
}>;
export declare function deleteCampaign(campaignId: number): Promise<void>;
export declare function setCampaignCover(campaignId: number, imageUrl: string): Promise<void>;
export declare function listCampaignDonations(req: Request, campaignId: number): Promise<import("../types").PaginatedResult<{
    donor: {
        id: number;
        full_name: string;
        avatar_url: string | null;
    };
} & {
    id: number;
    donor_id: number;
    campaign_id: number;
    payment_id: number;
    amount: Prisma.Decimal;
    is_anonymous: boolean;
    is_recurring: boolean;
    message: string | null;
    donated_at: Date;
}>>;
export declare function listCampaignUpdates(req: Request, campaignId: number): Promise<import("../types").PaginatedResult<{
    id: number;
    title: string;
    campaign_id: number;
    content: string;
    media_url: string | null;
    posted_at: Date;
}>>;
export declare function createCampaignUpdate(campaignId: number, title: string, content: string, media_url?: string): Promise<{
    campaign: {
        id: number;
        creator_id: number;
        title: string;
    };
} & {
    id: number;
    title: string;
    campaign_id: number;
    content: string;
    media_url: string | null;
    posted_at: Date;
}>;
export declare function listComments(req: Request, campaignId: number): Promise<import("../types").PaginatedResult<{
    user: {
        id: number;
        full_name: string;
        avatar_url: string | null;
    };
} & {
    id: number;
    created_at: Date;
    campaign_id: number;
    user_id: number;
    content: string;
}>>;
export declare function addComment(userId: number, campaignId: number, content: string): Promise<{
    user: {
        id: number;
        full_name: string;
        avatar_url: string | null;
    };
} & {
    id: number;
    created_at: Date;
    campaign_id: number;
    user_id: number;
    content: string;
}>;
export declare function reportCampaign(reporterId: number, campaignId: number, reason: "fraud" | "inappropriate" | "spam" | "other"): Promise<{
    id: number;
    status: import("@prisma/client").$Enums.ReportStatus;
    campaign_id: number;
    reporter_id: number;
    reason: import("@prisma/client").$Enums.ReportReason;
    reported_at: Date;
}>;
export declare function getCampaignOwnerId(campaignId: number): Promise<number | null>;
