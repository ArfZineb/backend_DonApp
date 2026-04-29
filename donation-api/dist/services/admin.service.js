"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listAllUsers = listAllUsers;
exports.banUser = banUser;
exports.verifyUserKyc = verifyUserKyc;
exports.listAllCampaigns = listAllCampaigns;
exports.setCampaignStatus = setCampaignStatus;
exports.listReports = listReports;
exports.updateReportStatus = updateReportStatus;
const database_1 = require("../config/database");
const pagination_1 = require("../utils/pagination");
const response_1 = require("../utils/response");
const httpError_1 = require("../utils/httpError");
async function listAllUsers(req) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.user.findMany({
            skip,
            take: limit,
            orderBy: { id: "asc" },
            select: {
                id: true,
                full_name: true,
                email: true,
                role: true,
                is_verified: true,
                is_banned: true,
                created_at: true,
            },
        }),
        database_1.prisma.user.count(),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function banUser(userId) {
    const u = await database_1.prisma.user.findUnique({ where: { id: userId } });
    if (!u) {
        throw new httpError_1.HttpError(404, "User not found");
    }
    await database_1.prisma.user.update({
        where: { id: userId },
        data: { is_banned: true },
    });
}
async function verifyUserKyc(userId) {
    const u = await database_1.prisma.user.findUnique({ where: { id: userId } });
    if (!u) {
        throw new httpError_1.HttpError(404, "User not found");
    }
    await database_1.prisma.user.update({
        where: { id: userId },
        data: { is_verified: true },
    });
}
async function listAllCampaigns(req) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.campaign.findMany({
            skip,
            take: limit,
            orderBy: { id: "desc" },
            include: {
                category: { select: { id: true, name: true } },
                creator: { select: { id: true, email: true, full_name: true } },
            },
        }),
        database_1.prisma.campaign.count(),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function setCampaignStatus(campaignId, status) {
    const c = await database_1.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!c) {
        throw new httpError_1.HttpError(404, "Campaign not found");
    }
    await database_1.prisma.campaign.update({
        where: { id: campaignId },
        data: { status },
    });
}
async function listReports(req) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.report.findMany({
            skip,
            take: limit,
            orderBy: { reported_at: "desc" },
            include: {
                reporter: { select: { id: true, email: true, full_name: true } },
                campaign: { select: { id: true, title: true } },
            },
        }),
        database_1.prisma.report.count(),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
async function updateReportStatus(reportId, status) {
    const r = await database_1.prisma.report.findUnique({ where: { id: reportId } });
    if (!r) {
        throw new httpError_1.HttpError(404, "Report not found");
    }
    await database_1.prisma.report.update({
        where: { id: reportId },
        data: { status },
    });
}
//# sourceMappingURL=admin.service.js.map