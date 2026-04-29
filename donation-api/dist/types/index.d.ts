import type { UserRole } from "@prisma/client";
export interface JwtPayload {
    userId: number;
    email: string;
    role: UserRole;
}
export interface ApiSuccess<T> {
    success: true;
    data: T;
    message?: string;
}
export interface ApiErrorBody {
    success: false;
    error: string;
    details?: unknown;
}
export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    totalPages: number;
    limit: number;
}
export type SortOrder = "asc" | "desc";
