"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const multer_1 = __importDefault(require("multer"));
const zod_1 = require("zod");
const httpError_1 = require("../utils/httpError");
const response_1 = require("../utils/response");
function errorHandler(err, _req, res, _next) {
    if (err instanceof multer_1.default.MulterError) {
        (0, response_1.sendError)(res, 400, err.message);
        return;
    }
    if (err instanceof zod_1.ZodError) {
        (0, response_1.sendError)(res, 400, "Validation failed", err.flatten());
        return;
    }
    if (err instanceof httpError_1.HttpError) {
        (0, response_1.sendError)(res, err.status, err.message);
        return;
    }
    if (err instanceof Error) {
        const known = err;
        if (known.status === 429) {
            (0, response_1.sendError)(res, 429, err.message);
            return;
        }
        if (known.status === 401) {
            (0, response_1.sendError)(res, 401, err.message);
            return;
        }
        if (known.status === 403) {
            (0, response_1.sendError)(res, 403, err.message);
            return;
        }
        if (known.status === 404) {
            (0, response_1.sendError)(res, 404, err.message);
            return;
        }
        if (known.status === 409) {
            (0, response_1.sendError)(res, 409, err.message);
            return;
        }
    }
    // eslint-disable-next-line no-console
    console.error(err);
    (0, response_1.sendError)(res, 500, "Internal server error");
}
//# sourceMappingURL=errorHandler.js.map