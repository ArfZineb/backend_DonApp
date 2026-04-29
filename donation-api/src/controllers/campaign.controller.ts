import type { Request, Response } from "express";
import * as campaignService from "../services/campaign.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendError, sendSuccess } from "../utils/response";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await campaignService.listActiveCampaigns(req);
  sendSuccess(res, result);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const c = await campaignService.createCampaign(req.user!.userId, req.body);
  sendSuccess(res, c, 201, "Campaign created");
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const c = await campaignService.getCampaignById(id, req.user?.userId, req.user?.role);
  sendSuccess(res, c);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const c = await campaignService.updateCampaign(id, req.body);
  sendSuccess(res, c, 200, "Campaign updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await campaignService.deleteCampaign(id);
  sendSuccess(res, { ok: true }, 200, "Campaign deleted");
});

export const uploadCover = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const file = req.file as { path?: string } | undefined;
  if (!file?.path) {
    sendError(res, 400, "No file uploaded");
    return;
  }
  await campaignService.setCampaignCover(id, file.path);
  sendSuccess(res, { cover_image_url: file.path });
});

export const listDonations = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = await campaignService.listCampaignDonations(req, id);
  sendSuccess(res, result);
});

export const listUpdates = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = await campaignService.listCampaignUpdates(req, id);
  sendSuccess(res, result);
});

export const postUpdate = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const u = await campaignService.createCampaignUpdate(id, req.body.title, req.body.content, req.body.media_url);
  sendSuccess(res, u, 201, "Update posted");
});

export const listComments = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = await campaignService.listComments(req, id);
  sendSuccess(res, result);
});

export const postComment = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const c = await campaignService.addComment(req.user!.userId, id, req.body.content);
  sendSuccess(res, c, 201, "Comment added");
});

export const report = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const r = await campaignService.reportCampaign(req.user!.userId, id, req.body.reason);
  sendSuccess(res, r, 201, "Report submitted");
});
