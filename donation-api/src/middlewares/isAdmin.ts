import type { NextFunction, Request, Response } from "express";
import { sendError } from "../utils/response";

export function isAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    sendError(res, 401, "Unauthorized");
    return;
  }
  if (req.user.role !== "admin") {
    sendError(res, 403, "Admin access required");
    return;
  }
  next();
}
