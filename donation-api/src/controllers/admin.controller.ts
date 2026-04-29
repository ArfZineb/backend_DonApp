import type { Request, Response } from "express";
import * as adminService from "../services/admin.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/response";

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const result = await adminService.listAllUsers(req);
  sendSuccess(res, result);
});

export const banUser = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await adminService.banUser(id);
  sendSuccess(res, { ok: true }, 200, "User banned");
});

export const verifyUser = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await adminService.verifyUserKyc(id);
  sendSuccess(res, { ok: true }, 200, "User verified");
});

export const listCampaigns = asyncHandler(async (req: Request, res: Response) => {
  const result = await adminService.listAllCampaigns(req);
  sendSuccess(res, result);
});

export const setCampaignStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await adminService.setCampaignStatus(id, req.body.status);
  sendSuccess(res, { ok: true });
});

export const listReports = asyncHandler(async (req: Request, res: Response) => {
  const result = await adminService.listReports(req);
  sendSuccess(res, result);
});

export const patchReport = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await adminService.updateReportStatus(id, req.body.status);
  sendSuccess(res, { ok: true });
});
