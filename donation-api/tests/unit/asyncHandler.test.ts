import type { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../../src/utils/asyncHandler";

async function flush(): Promise<void> {
  await Promise.resolve();
  await new Promise<void>((r) => {
    setImmediate(r);
  });
}

describe("asyncHandler", () => {
  it("propagates errors to next", async () => {
    const err = new Error("boom");
    const wrapped = asyncHandler(async () => {
      throw err;
    });
    const next = jest.fn() as NextFunction;
    wrapped({} as Request, {} as Response, next);
    await flush();
    expect(next).toHaveBeenCalledWith(err);
  });
});
