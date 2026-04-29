import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { authenticateJWT } from "../../src/middlewares/authenticateJWT";
import { loadEnv } from "../../src/config/env";

loadEnv();

describe("authenticateJWT", () => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const res = { status } as unknown as Response;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("rejects missing header", () => {
    const req = { headers: {} } as Request;
    authenticateJWT(req, res, next);
    expect(status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("accepts valid token", () => {
    const env = loadEnv();
    const token = jwt.sign({ userId: 1, email: "a@b.c", role: "user" }, env.JWT_ACCESS_SECRET, {
      expiresIn: "15m",
    });
    const req = { headers: { authorization: `Bearer ${token}` } } as unknown as Request;
    authenticateJWT(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user?.userId).toBe(1);
  });
});
