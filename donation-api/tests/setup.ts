import { config } from "dotenv";

config({ path: ".env" });
process.env.NODE_ENV = "test";
process.env.JWT_ACCESS_SECRET ??= "test_jwt_access_secret_minimum_16";
process.env.JWT_REFRESH_SECRET ??= "test_jwt_refresh_secret_minimum_16";
process.env.REDIS_URL ??= "redis://127.0.0.1:6379";
process.env.FRONTEND_URL ??= "http://localhost:3000";
process.env.BCRYPT_ROUNDS ??= "12";
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}
process.env.DATABASE_URL ??= "postgresql://USER:PASSWORD@localhost:5432/donation_test";

jest.mock("firebase-admin/auth", () => ({
  getAuth: jest.fn(() => ({
    verifyIdToken: jest.fn().mockResolvedValue({
      email: "oauth@test.com",
      name: "OAuth User",
      picture: "https://example.com/p.png",
    }),
  })),
}));

jest.mock("../src/middlewares/rateLimiter", () => ({
  globalRateLimiter: (_a: unknown, _b: unknown, next: () => void) => {
    next();
  },
  authRateLimiter: (_a: unknown, _b: unknown, next: () => void) => {
    next();
  },
}));

jest.mock("../src/config/redis", () => ({
  getRedis: () => ({
    call: jest.fn().mockResolvedValue(0),
    quit: jest.fn().mockResolvedValue(undefined),
  }),
  closeRedis: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("../src/config/bullBoard", () => ({
  attachBullBoard: jest.fn(),
}));

jest.mock("../src/middlewares/uploadMiddleware", () => ({
  avatarUpload: {
    single: (_field: string) => (_req: unknown, _res: unknown, next: () => void) => {
      next();
    },
  },
  campaignCoverUpload: {
    single: (_field: string) => (_req: unknown, _res: unknown, next: () => void) => {
      next();
    },
  },
}));
