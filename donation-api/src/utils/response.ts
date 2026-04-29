import type { Response } from "express";
import type { ApiErrorBody, ApiSuccess, PaginatedResult } from "../types";

export function sendSuccess<T>(
  res: Response,
  data: T,
  status = 200,
  message?: string,
): Response {
  const body: ApiSuccess<T> = message
    ? { success: true, data, message }
    : { success: true, data };
  return res.status(status).json(body);
}

export function sendError(
  res: Response,
  status: number,
  error: string,
  details?: unknown,
): Response {
  const body: ApiErrorBody = details !== undefined ? { success: false, error, details } : { success: false, error };
  return res.status(status).json(body);
}

export function paginated<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    data: items,
    total,
    page,
    totalPages,
    limit,
  };
}
