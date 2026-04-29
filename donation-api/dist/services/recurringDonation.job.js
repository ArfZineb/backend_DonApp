"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processRecurringDonationJob = processRecurringDonationJob;
const node_crypto_1 = require("node:crypto");
const database_1 = require("../config/database");
const notification_service_1 = require("./notification.service");
function nextBillingDate(from, frequency) {
    const d = new Date(from);
    if (frequency === "monthly") {
        d.setMonth(d.getMonth() + 1);
    }
    else if (frequency === "quarterly") {
        d.setMonth(d.getMonth() + 3);
    }
    else {
        d.setFullYear(d.getFullYear() + 1);
    }
    return d;
}
async function processRecurringDonationJob(recurringDonationId) {
    const recurring = await database_1.prisma.recurringDonation.findUnique({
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
    const transactionId = `pending_${(0, node_crypto_1.randomUUID)()}`;
    await database_1.prisma.$transaction(async (tx) => {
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
    await (0, notification_service_1.sendPushAndPersist)({
        userId: donation.donor_id,
        type: "reminder",
        title: "Recurring donation",
        body: `Please complete your recurring donation to "${donation.campaign.title}".`,
    });
}
//# sourceMappingURL=recurringDonation.job.js.map