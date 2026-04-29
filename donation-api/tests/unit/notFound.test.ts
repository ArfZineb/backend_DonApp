import type { Request, Response } from "express";
import { notFound } from "../../src/middlewares/notFound";

describe("notFound", () => {
  it("returns 404 json", () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    notFound({} as Request, res);
    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });
});
