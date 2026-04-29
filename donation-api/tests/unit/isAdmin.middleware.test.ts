import type { NextFunction, Request, Response } from "express";
import { isAdmin } from "../../src/middlewares/isAdmin";

describe("isAdmin", () => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const res = { status } as unknown as Response;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("blocks without user", () => {
    isAdmin({} as Request, res, next);
    expect(status).toHaveBeenCalledWith(401);
  });

  it("blocks non-admin", () => {
    const req = { user: { userId: 1, email: "a@b.c", role: "user" } } as Request;
    isAdmin(req, res, next);
    expect(status).toHaveBeenCalledWith(403);
  });

  it("allows admin", () => {
    const req = { user: { userId: 1, email: "a@b.c", role: "admin" } } as Request;
    isAdmin(req, res, next);
    expect(next).toHaveBeenCalled();
  });
});
