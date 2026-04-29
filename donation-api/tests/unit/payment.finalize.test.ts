jest.mock("../../src/services/notification.service", () => ({
  sendPushAndPersist: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("../../src/config/database", () => ({
  prisma: {
    $transaction: jest.fn(async (fn: (tx: PaymentTx) => Promise<unknown>) => {
      const pay = {
        id: 1,
        status: "pending",
        amount: {},
        donation: {
          campaign_id: 9,
          campaign: { creator_id: 3, title: "Camp" },
        },
      };
      const tx: PaymentTx = {
        payment: {
          findUnique: jest.fn().mockResolvedValue(pay),
          update: jest.fn().mockResolvedValue({}),
        },
        campaign: {
          update: jest.fn().mockResolvedValue({}),
        },
      };
      return fn(tx);
    }),
    campaign: {
      findUnique: jest.fn().mockResolvedValue({
        id: 9,
        title: "Camp",
        raised_amount: { gte: jest.fn().mockReturnValue(true) },
        goal_amount: {},
      }),
    },
  },
}));

import { prisma } from "../../src/config/database";
import { sendPushAndPersist } from "../../src/services/notification.service";
import { finalizeSuccessfulPayment } from "../../src/services/payment.service";

interface PaymentTx {
  payment: {
    findUnique: jest.Mock;
    update: jest.Mock;
  };
  campaign: {
    update: jest.Mock;
  };
}

describe("finalizeSuccessfulPayment", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("runs transaction and sends notifications", async () => {
    await finalizeSuccessfulPayment(1, "txn_1", undefined);
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(sendPushAndPersist).toHaveBeenCalled();
  });
});
