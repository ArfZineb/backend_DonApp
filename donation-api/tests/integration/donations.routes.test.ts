jest.mock("../../src/config/database", () => ({
  prisma: {
    campaign: { findUnique: jest.fn() },
    payment: { create: jest.fn() },
    donation: { create: jest.fn() },
    recurringDonation: { create: jest.fn(), findUniqueOrThrow: jest.fn() },
    $transaction: jest.fn(async (fn: (tx: unknown) => Promise<unknown>) => {
      const tx = {
        payment: { create: jest.fn().mockResolvedValue({ id: 5 }) },
        donation: { create: jest.fn().mockResolvedValue({ id: 6 }) },
        recurringDonation: { create: jest.fn() },
      };
      return fn(tx);
    }),
  },
}));

jest.mock("../../src/jobs/recurringDonation.queue", () => ({
  scheduleRecurringDonationJob: jest.fn().mockResolvedValue(undefined),
}));

import jwt from "jsonwebtoken";
import { loadEnv } from "../../src/config/env";
import { createApp } from "../../src/app";
import { prisma } from "../../src/config/database";
import request from "supertest";

loadEnv();

const mockedCampaign = prisma.campaign as unknown as { findUnique: jest.Mock };

describe("POST /api/donations", () => {
  const app = createApp();
  const env = loadEnv();

  beforeEach(() => {
    jest.clearAllMocks();
    const future = new Date();
    future.setFullYear(future.getFullYear() + 1);
    mockedCampaign.findUnique.mockResolvedValue({
      status: "active",
      deadline: future,
    });
  });

  it("returns 401 without token", async () => {
    const res = await request(app).post("/api/donations").send({
      campaign_id: 1,
      amount: 25,
      provider: "stripe",
    });
    expect(res.status).toBe(401);
  });

  it("returns 201 with valid token and body", async () => {
    const token = jwt.sign(
      { userId: 99, email: "d@e.f", role: "user" },
      env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" },
    );
    const res = await request(app)
      .post("/api/donations")
      .set("Authorization", `Bearer ${token}`)
      .send({
        campaign_id: 1,
        amount: 25,
        is_anonymous: false,
        is_recurring: false,
        provider: "stripe",
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });
});
