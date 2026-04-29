import type { CampaignStatus, ReportStatus } from "@prisma/client";
import type { Request } from "express";
export declare function listAllUsers(req: Request): Promise<import("../types").PaginatedResult<{
    id: number;
    full_name: string;
    email: string;
    is_verified: boolean;
    role: import("@prisma/client").$Enums.UserRole;
    is_banned: boolean;
    created_at: Date;
}>>;
export declare function banUser(userId: number): Promise<void>;
export declare function verifyUserKyc(userId: number): Promise<void>;
export declare function listAllCampaigns(req: Request): Promise<import("../types").PaginatedResult<{
    creator: {
        id: number;
        full_name: string;
        email: string;
    };
    category: {
        name: string;
        id: number;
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
    goal_amount: import("@prisma/client-runtime-utils").Decimal;
    raised_amount: import("@prisma/client-runtime-utils").Decimal;
    cover_image_url: string | null;
    status: import("@prisma/client").$Enums.CampaignStatus;
    deadline: Date;
}>>;
export declare function setCampaignStatus(campaignId: number, status: CampaignStatus): Promise<void>;
export declare function listReports(req: Request): Promise<import("../types").PaginatedResult<{
    campaign: {
        id: number;
        title: string;
    };
    reporter: {
        id: number;
        full_name: string;
        email: string;
    };
} & {
    id: number;
    status: import("@prisma/client").$Enums.ReportStatus;
    campaign_id: number;
    reporter_id: number;
    reason: import("@prisma/client").$Enums.ReportReason;
    reported_at: Date;
}>>;
export declare function updateReportStatus(reportId: number, status: ReportStatus): Promise<void>;
