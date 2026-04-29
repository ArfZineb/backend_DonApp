import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/env";
import type { JwtPayload } from "../types";
import { sendError } from "../utils/response";

export function authenticateJWT(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    sendError(res, 401, "Missing or invalid authorization header");
    return;
  }
  const token = header.slice(7);
  try {
    const env = getEnv();
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    sendError(res, 401, "Invalid or expired access token");
  }
}
