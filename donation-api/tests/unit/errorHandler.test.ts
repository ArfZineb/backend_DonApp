import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { errorHandler } from "../../src/middlewares/errorHandler";
import { HttpError } from "../../src/utils/httpError";

describe("errorHandler", () => {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const res = { status } as unknown as Response;
  const req = {} as Request;
  const next = jest.fn() as NextFunction;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("handles ZodError", () => {
    const err = new ZodError([{ code: "custom", message: "x", path: ["a"] }]);
    errorHandler(err, req, res, next);
    expect(status).toHaveBeenCalledWith(400);
  });

  it("handles HttpError", () => {
    errorHandler(new HttpError(403, "nope"), req, res, next);
    expect(status).toHaveBeenCalledWith(403);
  });

  it("handles unknown as 500", () => {
    errorHandler(new Error("x"), req, res, next);
    expect(status).toHaveBeenCalledWith(500);
  });

  it("handles MulterError", () => {
    const err = new multer.MulterError("LIMIT_FILE_SIZE", "f");
    errorHandler(err, req, res, next);
    expect(status).toHaveBeenCalledWith(400);
  });
});
