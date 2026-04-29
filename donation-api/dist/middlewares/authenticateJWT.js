"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateJWT = authenticateJWT;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const response_1 = require("../utils/response");
function authenticateJWT(req, res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        (0, response_1.sendError)(res, 401, "Missing or invalid authorization header");
        return;
    }
    const token = header.slice(7);
    try {
        const env = (0, env_1.getEnv)();
        const decoded = jsonwebtoken_1.default.verify(token, env.JWT_ACCESS_SECRET);
        req.user = decoded;
        next();
    }
    catch {
        (0, response_1.sendError)(res, 401, "Invalid or expired access token");
    }
}
//# sourceMappingURL=authenticateJWT.js.map