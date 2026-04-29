import type { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendError } from "../utils/response";

export function isOwner(getOwnerUserId: (req: Request) => Promise<number | null>) {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      sendError(res, 401, "Unauthorized");
      return;
    }
    const ownerId = await getOwnerUserId(req);
    if (ownerId === null) {
      sendError(res, 404, "Resource not found");
      return;
    }
    if (ownerId !== req.user.userId && req.user.role !== "admin") {
      sendError(res, 403, "You do not own this resource");
      return;
    }
    next();
  });
}
