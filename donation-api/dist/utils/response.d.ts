import type { Response } from "express";
import type { PaginatedResult } from "../types";
export declare function sendSuccess<T>(res: Response, data: T, status?: number, message?: string): Response;
export declare function sendError(res: Response, status: number, error: string, details?: unknown): Response;
export declare function paginated<T>(items: T[], total: number, page: number, limit: number): PaginatedResult<T>;
