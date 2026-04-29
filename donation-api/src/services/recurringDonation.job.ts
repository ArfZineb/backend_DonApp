import type { Frequency } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/database";
import { sendPushAndPersist } from "./notification.service";

function nextBillingDate(from: Date, frequency: Frequency): Date {
  const d = new Date(from);
  if (frequency === "monthly") {
    d.setMonth(d.getMonth() + 1);
  } else if (frequency === "quarterly") {
    d.setMonth(d.getMonth() + 3);
  } else {
    d.setFullYear(d.getFullYear() + 1);
  }
  return d;
}

export async function processRecurringDonationJob(recurringDonationId: number): Promise<void> {
  const recurring = await prisma.recurringDonation.findUnique({
    where: { id: recurringDonationId },
    include: {
      donation: {
        include: {
          campaign: true,
          donor: true,
          payment: true,
        },
      },
    },
  });
  if (!recurring || recurring.status !== "active") {
    return;
  }
  const { donation } = recurring;
  const amount = donation.amount;
  const transactionId = `pending_${randomUUID()}`;
  await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        user_id: donation.donor_id,
        provider: donation.payment.provider,
        transaction_id: transactionId,
        amount,
        currency: donation.payment.currency,
        status: "pending",
      },
    });
    await tx.donation.create({
      data: {
        donor_id: donation.donor_id,
        campaign_id: donation.campaign_id,
        payment_id: payment.id,
        amount,
        is_anonymous: donation.is_anonymous,
        is_recurring: true,
        message: donation.message,
      },
    });
    await tx.recurringDonation.update({
      where: { id: recurring.id },
      data: {
        next_billing_date: nextBillingDate(recurring.next_billing_date, recurring.frequency),
      },
    });
  });
  await sendPushAndPersist({
    userId: donation.donor_id,
    type: "reminder",
    title: "Recurring donation",
    body: `Please complete your recurring donation to "${donation.campaign.title}".`,
  });
}
