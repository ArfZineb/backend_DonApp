import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { validate } from "../../src/middlewares/validate";

describe("validate middleware", () => {
  it("passes parsed body on success", () => {
    const schema = z.object({ a: z.number() });
    const mw = validate(schema);
    const req = { body: { a: 1 } } as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;
    mw(req, res, next);
    expect(next).toHaveBeenCalled();
    expect((req as Request & { body: { a: number } }).body.a).toBe(1);
  });

  it("sends 400 on failure", () => {
    const schema = z.object({ a: z.number() });
    const mw = validate(schema);
    const req = { body: {} } as Request;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const next = jest.fn() as NextFunction;
    mw(req, res, next);
    expect(status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });
});
