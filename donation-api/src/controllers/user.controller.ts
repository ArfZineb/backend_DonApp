import type { Request, Response } from "express";
import * as userService from "../services/user.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendError, sendSuccess } from "../utils/response";

export const me = asyncHandler(async (req: Request, res: Response) => {
  const profile = await userService.getProfile(req.user!.userId);
  sendSuccess(res, profile);
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const updated = await userService.updateProfile(req.user!.userId, req.body);
  sendSuccess(res, updated, 200, "Profile updated");
});

export const deleteMe = asyncHandler(async (req: Request, res: Response) => {
  await userService.anonymizeUser(req.user!.userId);
  sendSuccess(res, { ok: true }, 200, "Account anonymized");
});

export const exportMe = asyncHandler(async (req: Request, res: Response) => {
  const data = await userService.exportUserData(req.user!.userId);
  sendSuccess(res, data);
});

export const uploadAvatar = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file as Express.Multer.File | undefined;
  if (!file?.path) {
    sendError(res, 400, "No file uploaded");
    return;
  }
  await userService.setAvatarFromUpload(req.user!.userId, file.path);
  sendSuccess(res, { avatar_url: file.path }, 200, "Avatar updated");
});

export const myDonations = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.listUserDonations(req, req.user!.userId);
  sendSuccess(res, result);
});

export const myNotifications = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.listUserNotifications(req, req.user!.userId);
  sendSuccess(res, result);
});

export const readNotification = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await userService.markNotificationRead(req.user!.userId, id);
  sendSuccess(res, { ok: true });
});
