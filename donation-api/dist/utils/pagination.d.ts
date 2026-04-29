import type { Request } from "express";
export declare function getPagination(req: Request): {
    page: number;
    limit: number;
    skip: number;
};
