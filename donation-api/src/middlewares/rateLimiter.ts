import rateLimit from "express-rate-limit";
import { RedisStore, type RedisReply, type SendCommandFn } from "rate-limit-redis";
import { getRedis } from "../config/redis";

const sendCommand: SendCommandFn = (...args: string[]) => {
  const redis = getRedis();
  const [command, ...rest] = args;
  return redis.call(command, ...rest) as Promise<RedisReply>;
};

const windowMs = 15 * 60 * 1000;

export const globalRateLimiter = rateLimit({
  windowMs,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand,
    prefix: "rl:global:",
  }),
  handler: (_req, res) => {
    const retryAfter = Math.ceil(windowMs / 1000);
    res.status(429).json({ message: "Too many requests", retryAfter });
  },
});

export const authRateLimiter = rateLimit({
  windowMs,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand,
    prefix: "rl:auth:",
  }),
  handler: (_req, res) => {
    const retryAfter = Math.ceil(windowMs / 1000);
    res.status(429).json({ message: "Too many requests", retryAfter });
  },
});
