jest.mock("../../src/config/database", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    refreshToken: {
      create: jest.fn().mockResolvedValue({}),
      deleteMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    passwordResetToken: { create: jest.fn(), findUnique: jest.fn(), delete: jest.fn() },
    $transaction: jest.fn((ops: unknown[]) => Promise.all(ops as Promise<unknown>[])),
  },
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed"),
  compare: jest.fn().mockResolvedValue(true),
}));

import { loadEnv } from "../../src/config/env";
import { createApp } from "../../src/app";
import { prisma } from "../../src/config/database";
import request from "supertest";

loadEnv();

const mockedUser = prisma.user as unknown as {
  findUnique: jest.Mock;
  create: jest.Mock;
};

describe("POST /api/auth/register", () => {
  const app = createApp();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUser.findUnique.mockResolvedValue(null);
    mockedUser.create.mockResolvedValue({
      id: 1,
      email: "new@example.com",
      full_name: "New User",
      role: "user",
    });
  });

  it("returns 400 for invalid body", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "bad" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("returns 201 when valid", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "new@example.com", password: "password12", full_name: "New User" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
  });
});
