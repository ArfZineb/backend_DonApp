"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCategory = createCategory;
exports.listCategoriesPaginated = listCategoriesPaginated;
const database_1 = require("../config/database");
const pagination_1 = require("../utils/pagination");
const response_1 = require("../utils/response");
const httpError_1 = require("../utils/httpError");
async function createCategory(name, slug, icon_url) {
    const existing = await database_1.prisma.category.findUnique({ where: { slug } });
    if (existing) {
        throw new httpError_1.HttpError(409, "Category slug already exists");
    }
    return database_1.prisma.category.create({
        data: { name, slug, icon_url },
    });
}
async function listCategoriesPaginated(req) {
    const { page, limit, skip } = (0, pagination_1.getPagination)(req);
    const [items, total] = await Promise.all([
        database_1.prisma.category.findMany({ skip, take: limit, orderBy: { name: "asc" } }),
        database_1.prisma.category.count(),
    ]);
    return (0, response_1.paginated)(items, total, page, limit);
}
//# sourceMappingURL=category.service.js.map