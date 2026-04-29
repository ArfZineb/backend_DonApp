"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = notFound;
const response_1 = require("../utils/response");
function notFound(_req, res) {
    (0, response_1.sendError)(res, 404, "Resource not found");
}
//# sourceMappingURL=notFound.js.map