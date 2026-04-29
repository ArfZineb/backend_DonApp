import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { HttpError } from "../utils/httpError";
import { sendError } from "../utils/response";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof multer.MulterError) {
    sendError(res, 400, err.message);
    return;
  }
  if (err instanceof ZodError) {
    sendError(res, 400, "Validation failed", err.flatten());
    return;
  }
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message);
    return;
  }
  if (err instanceof Error) {
    const known = err as Error & { status?: number };
    if (known.status === 429) {
      sendError(res, 429, err.message);
      return;
    }
    if (known.status === 401) {
      sendError(res, 401, err.message);
      return;
    }
    if (known.status === 403) {
      sendError(res, 403, err.message);
      return;
    }
    if (known.status === 404) {
      sendError(res, 404, err.message);
      return;
    }
    if (known.status === 409) {
      sendError(res, 409, err.message);
      return;
    }
  }
  // eslint-disable-next-line no-console
  console.error(err);
  sendError(res, 500, "Internal server error");
}
