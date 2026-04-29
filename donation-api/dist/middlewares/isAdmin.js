"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = isAdmin;
const response_1 = require("../utils/response");
function isAdmin(req, res, next) {
    if (!req.user) {
        (0, response_1.sendError)(res, 401, "Unauthorized");
        return;
    }
    if (req.user.role !== "admin") {
        (0, response_1.sendError)(res, 403, "Admin access required");
        return;
    }
    next();
}
//# sourceMappingURL=isAdmin.js.map