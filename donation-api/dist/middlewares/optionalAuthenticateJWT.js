"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuthenticateJWT = optionalAuthenticateJWT;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function optionalAuthenticateJWT(req, _res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        next();
        return;
    }
    const token = header.slice(7);
    try {
        const env = (0, env_1.getEnv)();
        const decoded = jsonwebtoken_1.default.verify(token, env.JWT_ACCESS_SECRET);
        req.user = decoded;
    }
    catch {
        req.user = undefined;
    }
    next();
}
//# sourceMappingURL=optionalAuthenticateJWT.js.map