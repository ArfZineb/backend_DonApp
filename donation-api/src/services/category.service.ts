import type { Request } from "express";
import { prisma } from "../config/database";
import { getPagination } from "../utils/pagination";
import { paginated } from "../utils/response";
import { HttpError } from "../utils/httpError";

export async function createCategory(name: string, slug: string, icon_url?: string) {
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    throw new HttpError(409, "Category slug already exists");
  }
  return prisma.category.create({
    data: { name, slug, icon_url },
  });
}

export async function listCategoriesPaginated(req: Request) {
  const { page, limit, skip } = getPagination(req);
  const [items, total] = await Promise.all([
    prisma.category.findMany({ skip, take: limit, orderBy: { name: "asc" } }),
    prisma.category.count(),
  ]);
  return paginated(items, total, page, limit);
}
