jest.mock("../../src/config/database", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

import type { NextFunction, Request, Response } from "express";
import { prisma } from "../../src/config/database";
import { isKYCVerified } from "../../src/middlewares/isKYCVerified";

const mockedUser = prisma.user as unknown as { findUnique: jest.Mock };

async function flush(): Promise<void> {
  await Promise.resolve();
  await new Promise<void>((r) => {
    setImmediate(r);
  });
}

describe("isKYCVerified", () => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const res = { status } as unknown as Response;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("403 when not verified", async () => {
    mockedUser.findUnique.mockResolvedValue({ is_verified: false });
    const req = { user: { userId: 1, email: "a@b.c", role: "user" } } as Request;
    isKYCVerified(req, res, next);
    await flush();
    expect(status).toHaveBeenCalledWith(403);
  });

  it("allows verified", async () => {
    mockedUser.findUnique.mockResolvedValue({ is_verified: true });
    const req = { user: { userId: 1, email: "a@b.c", role: "user" } } as Request;
    isKYCVerified(req, res, next);
    await flush();
    expect(next).toHaveBeenCalled();
  });
});
