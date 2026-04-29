"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.decodeRefreshExpiry = decodeRefreshExpiry;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function signAccessToken(payload) {
    const env = (0, env_1.getEnv)();
    return jsonwebtoken_1.default.sign(payload, env.JWT_ACCESS_SECRET, {
        expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });
}
function decodeRefreshExpiry() {
    const env = (0, env_1.getEnv)();
    const match = /^(\d+)([dhms])$/.exec(env.JWT_REFRESH_EXPIRES_IN.trim());
    if (!match || !match[1] || !match[2]) {
        return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
    const n = Number(match[1]);
    const u = match[2];
    let ms = n * 1000;
    if (u === "m") {
        ms = n * 60 * 1000;
    }
    if (u === "h") {
        ms = n * 60 * 60 * 1000;
    }
    if (u === "d") {
        ms = n * 24 * 60 * 60 * 1000;
    }
    return new Date(Date.now() + ms);
}
//# sourceMappingURL=tokens.js.map