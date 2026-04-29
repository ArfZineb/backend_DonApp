jest.mock("../../src/config/database", () => ({
  prisma: {
    campaign: { findUnique: jest.fn() },
    payment: { create: jest.fn() },
    donation: { create: jest.fn() },
    recurringDonation: { create: jest.fn(), findUniqueOrThrow: jest.fn() },
    $transaction: jest.fn(async (fn: (tx: unknown) => Promise<unknown>) => {
      const tx = {
        payment: { create: jest.fn().mockResolvedValue({ id: 10 }) },
        donation: { create: jest.fn().mockResolvedValue({ id: 20 }) },
        recurringDonation: { create: jest.fn() },
      };
      return fn(tx);
    }),
  },
}));

jest.mock("../../src/jobs/recurringDonation.queue", () => ({
  scheduleRecurringDonationJob: jest.fn().mockResolvedValue(undefined),
}));

import { prisma } from "../../src/config/database";
import * as donationService from "../../src/services/donation.service";

const mockedCampaign = prisma.campaign as unknown as { findUnique: jest.Mock };

describe("donation.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("throws when campaign not active", async () => {
    mockedCampaign.findUnique.mockResolvedValue({ status: "draft", deadline: new Date() });
    await expect(
      donationService.createDonation({
        donorId: 1,
        campaignId: 1,
        amount: 10,
        is_anonymous: false,
        is_recurring: false,
        provider: "stripe",
      }),
    ).rejects.toThrow();
  });
});
