import type { Request } from "express";
export declare function isOwner(getOwnerUserId: (req: Request) => Promise<number | null>): import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
