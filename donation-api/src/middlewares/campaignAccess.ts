import type { NextFunction, Request, Response } from "express";
import { getCampaignOwnerId } from "../services/campaign.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendError } from "../utils/response";
import { isOwner } from "./isOwner";

export const campaignOwnerOnly = isOwner(async (req: Request) => getCampaignOwnerId(Number(req.params.id)));

export const deleteCampaignGuard = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    sendError(res, 401, "Unauthorized");
    return;
  }
  const id = Number(req.params.id);
  const ownerId = await getCampaignOwnerId(id);
  if (ownerId === null) {
    sendError(res, 404, "Campaign not found");
    return;
  }
  if (ownerId !== req.user.userId && req.user.role !== "admin") {
    sendError(res, 403, "Forbidden");
    return;
  }
  next();
});
