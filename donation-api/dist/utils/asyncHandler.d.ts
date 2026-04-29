import type { NextFunction, Request, RequestHandler, Response } from "express";
type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<void | Response>;
export declare function asyncHandler(fn: AsyncRequestHandler): RequestHandler;
export {};
