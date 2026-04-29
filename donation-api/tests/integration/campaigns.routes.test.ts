jest.mock("../../src/config/database", () => ({
  prisma: {
    campaign: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
    },
  },
}));

import { loadEnv } from "../../src/config/env";
import { createApp } from "../../src/app";
import request from "supertest";

loadEnv();

describe("GET /api/campaigns", () => {
  const app = createApp();

  it("returns paginated list", async () => {
    const res = await request(app).get("/api/campaigns").query({ page: 1, limit: 10 });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.data).toEqual([]);
  });
});
