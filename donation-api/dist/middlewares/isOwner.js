"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOwner = isOwner;
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
function isOwner(getOwnerUserId) {
    return (0, asyncHandler_1.asyncHandler)(async (req, res, next) => {
        if (!req.user) {
            (0, response_1.sendError)(res, 401, "Unauthorized");
            return;
        }
        const ownerId = await getOwnerUserId(req);
        if (ownerId === null) {
            (0, response_1.sendError)(res, 404, "Resource not found");
            return;
        }
        if (ownerId !== req.user.userId && req.user.role !== "admin") {
            (0, response_1.sendError)(res, 403, "You do not own this resource");
            return;
        }
        next();
    });
}
//# sourceMappingURL=isOwner.js.map