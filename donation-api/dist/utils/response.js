"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.paginated = paginated;
function sendSuccess(res, data, status = 200, message) {
    const body = message
        ? { success: true, data, message }
        : { success: true, data };
    return res.status(status).json(body);
}
function sendError(res, status, error, details) {
    const body = details !== undefined ? { success: false, error, details } : { success: false, error };
    return res.status(status).json(body);
}
function paginated(items, total, page, limit) {
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
        data: items,
        total,
        page,
        totalPages,
        limit,
    };
}
//# sourceMappingURL=response.js.map