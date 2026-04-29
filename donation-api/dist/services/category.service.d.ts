import type { Request } from "express";
export declare function createCategory(name: string, slug: string, icon_url?: string): Promise<{
    name: string;
    id: number;
    slug: string;
    icon_url: string | null;
}>;
export declare function listCategoriesPaginated(req: Request): Promise<import("../types").PaginatedResult<{
    name: string;
    id: number;
    slug: string;
    icon_url: string | null;
}>>;
