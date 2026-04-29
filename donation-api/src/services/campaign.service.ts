import type { CampaignStatus } from "@prisma/client";
import { Prisma } from "@prisma/client";
import type { Request } from "express";
import { prisma } from "../config/database";
import { getPagination } from "../utils/pagination";
import { paginated } from "../utils/response";
import { HttpError } from "../utils/httpError";
import { sendPushAndPersist } from "./notification.service";

export async function listActiveCampaigns(req: Request) {
  const { page, limit, skip } = getPagination(req);
  const categoryRaw = req.query["category"];
  const categoryId =
    typeof categoryRaw === "string" && categoryRaw.length > 0 ? Number(categoryRaw) : undefined;
  const search = typeof req.query["search"] === "string" ? req.query["search"] : undefined;
  const sortParam = req.query["sort"];
  const order: Prisma.SortOrder =
    sortParam === "oldest" || sortParam === "asc" ? "asc" : "desc";
  const where: Prisma.CampaignWhereInput = { status: "active" };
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
    prisma.campaign.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: order },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        creator: { select: { id: true, full_name: true, avatar_url: true } },
      },
    }),
    prisma.campaign.count({ where }),
  ]);
  return paginated(items, total, page, limit);
}

export async function createCampaign(
  creatorId: number,
  data: {
    category_id: number;
    title: string;
    description: string;
    goal_amount: number;
    deadline: string;
  },
) {
  const deadline = new Date(data.deadline);
  if (Number.isNaN(deadline.getTime())) {
    throw new HttpError(400, "Invalid deadline");
  }
  return prisma.campaign.create({
    data: {
      creator_id: creatorId,
      category_id: data.category_id,
      title: data.title,
      description: data.description,
      goal_amount: new Prisma.Decimal(data.goal_amount),
      deadline,
      status: "draft",
    },
    include: {
      category: true,
    },
  });
}

export async function getCampaignById(id: number, viewerUserId?: number, viewerRole?: string) {
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      category: true,
      creator: {
        select: { id: true, full_name: true, avatar_url: true, bio: true, is_verified: true },
      },
    },
  });
  if (!campaign) {
    throw new HttpError(404, "Campaign not found");
  }
  const isOwner = viewerUserId === campaign.creator_id;
  const isAdminUser = viewerRole === "admin";
  if (campaign.status !== "active" && !isOwner && !isAdminUser) {
    throw new HttpError(404, "Campaign not found");
  }
  return campaign;
}

export async function updateCampaign(
  campaignId: number,
  data: Partial<{
    title: string;
    description: string;
    goal_amount: number;
    deadline: string;
    status: CampaignStatus;
    cover_image_url: string | null;
  }>,
) {
  const update: Prisma.CampaignUpdateInput = {};
  if (data.title !== undefined) {
    update.title = data.title;
  }
  if (data.description !== undefined) {
    update.description = data.description;
  }
  if (data.goal_amount !== undefined) {
    update.goal_amount = new Prisma.Decimal(data.goal_amount);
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
  return prisma.campaign.update({
    where: { id: campaignId },
    data: update,
    include: { category: true },
  });
}

export async function deleteCampaign(campaignId: number): Promise<void> {
  await prisma.campaign.delete({ where: { id: campaignId } });
}

export async function setCampaignCover(campaignId: number, imageUrl: string): Promise<void> {
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { cover_image_url: imageUrl },
  });
}

export async function listCampaignDonations(req: Request, campaignId: number) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.donation.findMany({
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
    prisma.donation.count({ where: { campaign_id: campaignId } }),
  ]);
  const masked = items.map((d) =>
    d.is_anonymous
      ? {
          ...d,
          donor: { id: 0, full_name: "Anonymous", avatar_url: null as string | null },
        }
      : d,
  );
  return paginated(masked, total, page, limit);
}

export async function listCampaignUpdates(req: Request, campaignId: number) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.campaignUpdate.findMany({
      where: { campaign_id: campaignId },
      skip,
      take: limit,
      orderBy: { posted_at: "desc" },
    }),
    prisma.campaignUpdate.count({ where: { campaign_id: campaignId } }),
  ]);
  return paginated(items, total, page, limit);
}

export async function createCampaignUpdate(campaignId: number, title: string, content: string, media_url?: string) {
  const update = await prisma.campaignUpdate.create({
    data: { campaign_id: campaignId, title, content, media_url },
    include: { campaign: { select: { id: true, title: true, creator_id: true } } },
  });
  const donors = await prisma.donation.findMany({
    where: { campaign_id: campaignId },
    distinct: ["donor_id"],
    select: { donor_id: true },
  });
  await Promise.all(
    donors.map((d) =>
      sendPushAndPersist({
        userId: d.donor_id,
        type: "update",
        title: "Campaign update",
        body: `${update.campaign.title}: ${title}`,
      }),
    ),
  );
  return update;
}

export async function listComments(req: Request, campaignId: number) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.comment.findMany({
      where: { campaign_id: campaignId },
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      include: {
        user: { select: { id: true, full_name: true, avatar_url: true } },
      },
    }),
    prisma.comment.count({ where: { campaign_id: campaignId } }),
  ]);
  return paginated(items, total, page, limit);
}

export async function addComment(userId: number, campaignId: number, content: string) {
  return prisma.comment.create({
    data: { user_id: userId, campaign_id: campaignId, content },
    include: { user: { select: { id: true, full_name: true, avatar_url: true } } },
  });
}

export async function reportCampaign(
  reporterId: number,
  campaignId: number,
  reason: "fraud" | "inappropriate" | "spam" | "other",
) {
  return prisma.report.create({
    data: {
      reporter_id: reporterId,
      campaign_id: campaignId,
      reason,
    },
  });
}

export async function getCampaignOwnerId(campaignId: number): Promise<number | null> {
  const c = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { creator_id: true },
  });
  return c?.creator_id ?? null;
}
