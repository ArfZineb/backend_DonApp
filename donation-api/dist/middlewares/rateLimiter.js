"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRateLimiter = exports.globalRateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const rate_limit_redis_1 = require("rate-limit-redis");
const redis_1 = require("../config/redis");
const sendCommand = (...args) => {
    const redis = (0, redis_1.getRedis)();
    const [command, ...rest] = args;
    return redis.call(command, ...rest);
};
const windowMs = 15 * 60 * 1000;
exports.globalRateLimiter = (0, express_rate_limit_1.default)({
    windowMs,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false,
    store: new rate_limit_redis_1.RedisStore({
        sendCommand,
        prefix: "rl:global:",
    }),
    handler: (_req, res) => {
        const retryAfter = Math.ceil(windowMs / 1000);
        res.status(429).json({ message: "Too many requests", retryAfter });
    },
});
exports.authRateLimiter = (0, express_rate_limit_1.default)({
    windowMs,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    store: new rate_limit_redis_1.RedisStore({
        sendCommand,
        prefix: "rl:auth:",
    }),
    handler: (_req, res) => {
        const retryAfter = Math.ceil(windowMs / 1000);
        res.status(429).json({ message: "Too many requests", retryAfter });
    },
});
//# sourceMappingURL=rateLimiter.js.map