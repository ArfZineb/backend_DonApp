jest.mock("../../src/config/database", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
      findUnique: jest.fn(),
    },
    passwordResetToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn((ops: unknown[]) => Promise.all(ops as Promise<unknown>[])),
  },
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed"),
  compare: jest.fn().mockResolvedValue(true),
}));

import bcrypt from "bcrypt";
import { prisma } from "../../src/config/database";
import * as authService from "../../src/services/auth.service";

const mockedPrisma = prisma as unknown as {
  user: {
    findUnique: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
  };
  refreshToken: {
    create: jest.Mock;
    delete: jest.Mock;
    deleteMany: jest.Mock;
    findUnique: jest.Mock;
  };
  passwordResetToken: {
    create: jest.Mock;
    findUnique: jest.Mock;
    delete: jest.Mock;
  };
  $transaction: jest.Mock;
};

describe("auth.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedPrisma.refreshToken.create.mockResolvedValue({});
    mockedPrisma.user.create.mockResolvedValue({
      id: 1,
      email: "a@b.c",
      full_name: "Test",
      role: "user",
    });
  });

  it("registerUser creates user and tokens", async () => {
    mockedPrisma.user.findUnique.mockResolvedValue(null);
    const result = await authService.registerUser({
      email: "a@b.c",
      password: "password12",
      full_name: "Test",
    });
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(mockedPrisma.user.create).toHaveBeenCalled();
    expect(mockedPrisma.refreshToken.create).toHaveBeenCalled();
  });

  it("registerUser rejects duplicate email", async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({ id: 1 });
    await expect(
      authService.registerUser({ email: "a@b.c", password: "password12", full_name: "T" }),
    ).rejects.toThrow();
  });

  it("loginUser rejects missing user", async () => {
    mockedPrisma.user.findUnique.mockResolvedValue(null);
    await expect(authService.loginUser({ email: "x@y.z", password: "p" })).rejects.toThrow();
  });

  it("loginUser succeeds", async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: "a@b.c",
      is_banned: false,
      auth_provider: "email",
      password_hash: "hashed",
      role: "user",
    });
    const result = await authService.loginUser({ email: "a@b.c", password: "p" });
    expect(result.accessToken).toBeDefined();
    expect(bcrypt.compare).toHaveBeenCalled();
  });
});
