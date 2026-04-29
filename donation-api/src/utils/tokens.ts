import jwt from "jsonwebtoken";
import { getEnv } from "../config/env";
import type { JwtPayload } from "../types";

export function signAccessToken(payload: JwtPayload): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);
}

export function decodeRefreshExpiry(): Date {
  const env = getEnv();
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
