import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { sendError } from "../utils/response";

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 400, "Validation failed", parsed.error.flatten());
      return;
    }
    req.body = parsed.data;
    next();
  };
}
