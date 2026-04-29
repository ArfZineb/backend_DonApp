"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isKYCVerified = void 0;
const database_1 = require("../config/database");
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
exports.isKYCVerified = (0, asyncHandler_1.asyncHandler)(async (req, res, next) => {
    if (!req.user) {
        (0, response_1.sendError)(res, 401, "Unauthorized");
        return;
    }
    const user = await database_1.prisma.user.findUnique({
        where: { id: req.user.userId },
        select: { is_verified: true },
    });
    if (!user?.is_verified) {
        (0, response_1.sendError)(res, 403, "KYC verification required to perform this action");
        return;
    }
    next();
});
//# sourceMappingURL=isKYCVerified.js.map