import type { CampaignStatus, ReportStatus } from "@prisma/client";
import type { Request } from "express";
import { prisma } from "../config/database";
import { getPagination } from "../utils/pagination";
import { paginated } from "../utils/response";
import { HttpError } from "../utils/httpError";

export async function listAllUsers(req: Request) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.user.findMany({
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
    prisma.user.count(),
  ]);
  return paginated(items, total, page, limit);
}

export async function banUser(userId: number): Promise<void> {
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) {
    throw new HttpError(404, "User not found");
  }
  await prisma.user.update({
    where: { id: userId },
    data: { is_banned: true },
  });
}

export async function verifyUserKyc(userId: number): Promise<void> {
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) {
    throw new HttpError(404, "User not found");
  }
  await prisma.user.update({
    where: { id: userId },
    data: { is_verified: true },
  });
}

export async function listAllCampaigns(req: Request) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.campaign.findMany({
      skip,
      take: limit,
      orderBy: { id: "desc" },
      include: {
        category: { select: { id: true, name: true } },
        creator: { select: { id: true, email: true, full_name: true } },
      },
    }),
    prisma.campaign.count(),
  ]);
  return paginated(items, total, page, limit);
}

export async function setCampaignStatus(campaignId: number, status: CampaignStatus): Promise<void> {
  const c = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!c) {
    throw new HttpError(404, "Campaign not found");
  }
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status },
  });
}

export async function listReports(req: Request) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.report.findMany({
      skip,
      take: limit,
      orderBy: { reported_at: "desc" },
      include: {
        reporter: { select: { id: true, email: true, full_name: true } },
        campaign: { select: { id: true, title: true } },
      },
    }),
    prisma.report.count(),
  ]);
  return paginated(items, total, page, limit);
}

export async function updateReportStatus(reportId: number, status: ReportStatus): Promise<void> {
  const r = await prisma.report.findUnique({ where: { id: reportId } });
  if (!r) {
    throw new HttpError(404, "Report not found");
  }
  await prisma.report.update({
    where: { id: reportId },
    data: { status },
  });
}
