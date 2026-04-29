"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listActiveCampaigns = listActiveCampaigns;
exports.createCampaign = createCampaign;
exports.getCampaignById = getCampaignById;
exports.updateCampaign = updateCampaign;
exports.deleteCampaign = deleteCampaign;
exports.setCampaignCover = setCampaignCover;
exports.listCampaignDonations = listCampaignDonations;
exports.listCampaignUpdates = listCampaignUpdates;
exports.createCampaignUpdate = createCampaignUpdate;
exports.listComments = listComments;
exports.addComment = addComment;
exports.reportCampaign = reportCampaign;
exports.getCampaignOwnerId = getCampaignOwnerId;
const client_1 = require("@prisma/client");
const database_1 = require("../config/database");
const pagination_1 = require("../utils/pagination");
const response_1 = require("../utils/response");
const httpError_1 = require("../utils/httpError");
const notification_service_1 = require("./notification.service");
async function listActiveCampaigns(req) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const categoryRaw = req.query["category"];
    const categoryId = typeof categoryRaw === "string" && categoryRaw.length > 0 ? Number(categoryRaw) : undefined;
    const search = typeof req.query["search"] === "string" ? req.query["search"] : undefined;
    const sortParam = req.query["sort"];
    const order = sortParam === "oldest" || sortParam === "asc" ? "asc" : "desc";
    const where = { status: "active" };
    if (categoryId !== undefined && Number.isFinite(categoryId)) {
        where.category_id = categoryId;
    }
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
        ];
    }
    const [items, total] = await Promise.all([
        database_1.prisma.campaign.findMany({
            where,
            skip,
            take: limit,
            orderBy: { created_at: order },
            include: {
                category: { select: { id: true, name: true, slug: true } },
                creator: { select: { id: true, full_name: true, avatar_url: true } },
            },
        }),
        database_1.prisma.campaign.count({ where }),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function createCampaign(creatorId, data) {
    const deadline = new Date(data.deadline);
    if (Number.isNaN(deadline.getTime())) {
        throw new httpError_1.HttpError(400, "Invalid deadline");
    }
    return database_1.prisma.campaign.create({
        data: {
            creator_id: creatorId,
            category_id: data.category_id,
            title: data.title,
            description: data.description,
            goal_amount: new client_1.Prisma.Decimal(data.goal_amount),
            deadline,
            status: "draft",
        },
        include: {
            category: true,
        },
    });
}
async function getCampaignById(id, viewerUserId, viewerRole) {
    const campaign = await database_1.prisma.campaign.findUnique({
        where: { id },
        include: {
            category: true,
            creator: {
                select: { id: true, full_name: true, avatar_url: true, bio: true, is_verified: true },
            },
        },
    });
    if (!campaign) {
        throw new httpError_1.HttpError(404, "Campaign not found");
    }
    const isOwner = viewerUserId === campaign.creator_id;
    const isAdminUser = viewerRole === "admin";
    if (campaign.status !== "active" && !isOwner && !isAdminUser) {
        throw new httpError_1.HttpError(404, "Campaign not found");
    }
    return campaign;
}
async function updateCampaign(campaignId, data) {
    const update = {};
    if (data.title !== undefined) {
        update.title = data.title;
    }
    if (data.description !== undefined) {
        update.description = data.description;
    }
    if (data.goal_amount !== undefined) {
        update.goal_amount = new client_1.Prisma.Decimal(data.goal_amount);
    }
    if (data.deadline !== undefined) {
        update.deadline = new Date(data.deadline);
    }
    if (data.status !== undefined) {
        update.status = data.status;
    }
    if (data.cover_image_url !== undefined) {
        update.cover_image_url = data.cover_image_url;
    }
    return database_1.prisma.campaign.update({
        where: { id: campaignId },
        data: update,
        include: { category: true },
    });
}
async function deleteCampaign(campaignId) {
    await database_1.prisma.campaign.delete({ where: { id: campaignId } });
}
async function setCampaignCover(campaignId, imageUrl) {
    await database_1.prisma.campaign.update({
        where: { id: campaignId },
        data: { cover_image_url: imageUrl },
    });
}
async function listCampaignDonations(req, campaignId) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.donation.findMany({
            where: { campaign_id: campaignId },
            skip,
            take: limit,
            orderBy: { donated_at: "desc" },
            include: {
                donor: {
                    select: {
                        id: true,
                        full_name: true,
                        avatar_url: true,
                    },
                },
            },
        }),
        database_1.prisma.donation.count({ where: { campaign_id: campaignId } }),
    ]);
    const masked = items.map((d) => d.is_anonymous
        ? {
            ...d,
            donor: { id: 0, full_name: "Anonymous", avatar_url: null },
        }
        : d);
    return (0, response_1.paginated)(masked, total, page, limit);
}
async function listCampaignUpdates(req, campaignId) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.campaignUpdate.findMany({
            where: { campaign_id: campaignId },
            skip,
            take: limit,
            orderBy: { posted_at: "desc" },
        }),
        database_1.prisma.campaignUpdate.count({ where: { campaign_id: campaignId } }),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function createCampaignUpdate(campaignId, title, content, media_url) {
    const update = await database_1.prisma.campaignUpdate.create({
        data: { campaign_id: campaignId, title, content, media_url },
        include: { campaign: { select: { id: true, title: true, creator_id: true } } },
    });
    const donors = await database_1.prisma.donation.findMany({
        where: { campaign_id: campaignId },
        distinct: ["donor_id"],
        select: { donor_id: true },
    });
    await Promise.all(donors.map((d) => (0, notification_service_1.sendPushAndPersist)({
        userId: d.donor_id,
        type: "update",
        title: "Campaign update",
        body: `${update.campaign.title}: ${title}`,
    })));
    return update;
}
async function listComments(req, campaignId) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.comment.findMany({
            where: { campaign_id: campaignId },
            skip,
            take: limit,
            orderBy: { created_at: "desc" },
            include: {
                user: { select: { id: true, full_name: true, avatar_url: true } },
            },
        }),
        database_1.prisma.comment.count({ where: { campaign_id: campaignId } }),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function addComment(userId, campaignId, content) {
    return database_1.prisma.comment.create({
        data: { user_id: userId, campaign_id: campaignId, content },
        include: { user: { select: { id: true, full_name: true, avatar_url: true } } },
    });
}
async function reportCampaign(reporterId, campaignId, reason) {
    return database_1.prisma.report.create({
        data: {
            reporter_id: reporterId,
            campaign_id: campaignId,
            reason,
        },
    });
}
async function getCampaignOwnerId(campaignId) {
    const c = await database_1.prisma.campaign.findUnique({
        where: { id: campaignId },
        select: { creator_id: true },
    });
    return c?.creator_id ?? null;
}
//# sourceMappingURL=campaign.service.js.map