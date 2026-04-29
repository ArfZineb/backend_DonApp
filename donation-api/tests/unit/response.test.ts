import type { Response } from "express";
import { paginated, sendError, sendSuccess } from "../../src/utils/response";

describe("response helpers", () => {
  it("sendSuccess wraps payload", () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    sendSuccess(res, { a: 1 }, 200, "ok");
    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: { a: 1 }, message: "ok" }));
  });

  it("sendError wraps error", () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    sendError(res, 400, "bad", { x: 1 });
    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, error: "bad", details: { x: 1 } }),
    );
  });

  it("paginated computes totalPages", () => {
    const p = paginated([1, 2], 45, 2, 20);
    expect(p.totalPages).toBe(3);
    expect(p.data).toEqual([1, 2]);
  });
});
