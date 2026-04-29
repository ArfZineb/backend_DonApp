import type { Request, Response } from "express";
import * as categoryService from "../services/category.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/response";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await categoryService.listCategoriesPaginated(req);
  sendSuccess(res, result);
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const c = await categoryService.createCategory(req.body.name, req.body.slug, req.body.icon_url);
  sendSuccess(res, c, 201, "Category created");
});
