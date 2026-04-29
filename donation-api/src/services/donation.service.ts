import type { Frequency, PaymentProvider } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/database";
import { HttpError } from "../utils/httpError";
import { scheduleRecurringDonationJob } from "../jobs/recurringDonation.queue";

function computeNextBilling(frequency: Frequency): Date {
  const d = new Date();
  if (frequency === "monthly") {
    d.setMonth(d.getMonth() + 1);
  } else if (frequency === "quarterly") {
    d.setMonth(d.getMonth() + 3);
  } else {
    d.setFullYear(d.getFullYear() + 1);
  }
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function createDonation(input: {
  donorId: number;
  campaignId: number;
  amount: number;
  is_anonymous: boolean;
  is_recurring: boolean;
  message?: string;
  provider: PaymentProvider;
  frequency?: Frequency;
}) {
  const campaign = await prisma.campaign.findUnique({ where: { id: input.campaignId } });
  if (!campaign || campaign.status !== "active") {
    throw new HttpError(400, "Campaign is not accepting donations");
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(campaign.deadline);
  deadline.setHours(0, 0, 0, 0);
  if (deadline < today) {
    throw new HttpError(400, "Campaign deadline has passed");
  }
  if (input.is_recurring && !input.frequency) {
    throw new HttpError(400, "frequency is required for recurring donations");
  }
  const amountDec = new Prisma.Decimal(input.amount);
  const transactionId = `pending_${randomUUID()}`;
  const created = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        user_id: input.donorId,
        provider: input.provider,
        transaction_id: transactionId,
        amount: amountDec,
        status: "pending",
      },
    });
    const donation = await tx.donation.create({
      data: {
        donor_id: input.donorId,
        campaign_id: input.campaignId,
        payment_id: payment.id,
        amount: amountDec,
        is_anonymous: input.is_anonymous,
        is_recurring: input.is_recurring,
        message: input.message,
      },
    });
    let recurringId: number | undefined;
    if (input.is_recurring && input.frequency) {
      const next = computeNextBilling(input.frequency);
      const rec = await tx.recurringDonation.create({
        data: {
          donation_id: donation.id,
          frequency: input.frequency,
          next_billing_date: next,
        },
      });
      recurringId = rec.id;
    }
    return { donation, payment, recurringId };
  });
  if (created.recurringId !== undefined) {
    const rec = await prisma.recurringDonation.findUniqueOrThrow({
      where: { id: created.recurringId },
    });
    await scheduleRecurringDonationJob(rec.id, rec.next_billing_date);
  }
  return created;
}

export async function getDonationForDonor(donationId: number, donorId: number) {
  const donation = await prisma.donation.findFirst({
    where: { id: donationId, donor_id: donorId },
    include: {
      campaign: true,
      payment: true,
      recurring_donation: true,
    },
  });
  if (!donation) {
    throw new HttpError(404, "Donation not found");
  }
  return donation;
}
