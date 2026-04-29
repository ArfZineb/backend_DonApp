import type { Request } from "express";
import { captureRawBody } from "../../src/middlewares/rawBody";

describe("captureRawBody", () => {
  it("stores buffer on request", () => {
    const req = {} as Request;
    const buf = Buffer.from("abc");
    captureRawBody(req, null, buf, "utf8");
    expect(req.rawBody?.toString()).toBe("abc");
  });
});
