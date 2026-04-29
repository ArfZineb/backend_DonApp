import type { Request } from "express";
import { getPagination } from "../../src/utils/pagination";

function mockReq(query: Record<string, string>): Request {
  return { query } as Request;
}

describe("getPagination", () => {
  it("uses defaults", () => {
    const p = getPagination(mockReq({}));
    expect(p.page).toBe(1);
    expect(p.limit).toBe(20);
    expect(p.skip).toBe(0);
  });

  it("caps limit at 100", () => {
    const p = getPagination(mockReq({ page: "2", limit: "500" }));
    expect(p.limit).toBe(100);
    expect(p.skip).toBe(100);
  });
});
