import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { optionalAuthenticateJWT } from "../../src/middlewares/optionalAuthenticateJWT";
import { loadEnv } from "../../src/config/env";

loadEnv();

describe("optionalAuthenticateJWT", () => {
  const next = jest.fn() as NextFunction;
  const res = {} as Response;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("continues without header", () => {
    const req = { headers: {} } as Request;
    optionalAuthenticateJWT(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user).toBeUndefined();
  });

  it("sets user when token valid", () => {
    const env = loadEnv();
    const token = jwt.sign({ userId: 2, email: "x@y.z", role: "user" }, env.JWT_ACCESS_SECRET, {
      expiresIn: "15m",
    });
    const req = { headers: { authorization: `Bearer ${token}` } } as unknown as Request;
    optionalAuthenticateJWT(req, res, next);
    expect(req.user?.userId).toBe(2);
  });
});
