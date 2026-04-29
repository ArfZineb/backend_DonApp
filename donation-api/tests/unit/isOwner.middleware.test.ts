import type { NextFunction, Request, Response } from "express";
import { isOwner } from "../../src/middlewares/isOwner";

async function flush(): Promise<void> {
  await Promise.resolve();
  await new Promise<void>((r) => {
    setImmediate(r);
  });
}

describe("isOwner", () => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const res = { status } as unknown as Response;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("403 when owner mismatch", async () => {
    const mw = isOwner(async () => 9);
    const req = { user: { userId: 1, email: "a@b.c", role: "user" } } as Request;
    mw(req, res, next);
    await flush();
    expect(status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("calls next when owner matches", async () => {
    const mw = isOwner(async () => 1);
    const req = { user: { userId: 1, email: "a@b.c", role: "user" } } as Request;
    mw(req, res, next);
    await flush();
    expect(next).toHaveBeenCalled();
  });

  it("admin bypasses ownership", async () => {
    const mw = isOwner(async () => 9);
    const req = { user: { userId: 1, email: "a@b.c", role: "admin" } } as Request;
    mw(req, res, next);
    await flush();
    expect(next).toHaveBeenCalled();
  });
});
