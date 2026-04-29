import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/database";
import { asyncHandler } from "../utils/asyncHandler";
import { sendError } from "../utils/response";

export const isKYCVerified = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    sendError(res, 401, "Unauthorized");
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { is_verified: true },
  });
  if (!user?.is_verified) {
    sendError(res, 403, "KYC verification required to perform this action");
    return;
  }
  next();
});
