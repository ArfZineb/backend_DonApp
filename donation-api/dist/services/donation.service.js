"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDonation = createDonation;
exports.getDonationForDonor = getDonationForDonor;
const client_1 = require("@prisma/client");
const node_crypto_1 = require("node:crypto");
const database_1 = require("../config/database");
const httpError_1 = require("../utils/httpError");
const recurringDonation_queue_1 = require("../jobs/recurringDonation.queue");
function computeNextBilling(frequency) {
    const d = new Date();
    if (frequency === "monthly") {
        d.setMonth(d.getMonth() + 1);
    }
    else if (frequency === "quarterly") {
        d.setMonth(d.getMonth() + 3);
    }
    else {
        d.setFullYear(d.getFullYear() + 1);
    }
    d.setHours(0, 0, 0, 0);
    return d;
}
async function createDonation(input) {
    const campaign = await database_1.prisma.campaign.findUnique({ where: { id: input.campaignId } });
    if (!campaign || campaign.status !== "active") {
        throw new httpError_1.HttpError(400, "Campaign is not accepting donations");
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(campaign.deadline);
    deadline.setHours(0, 0, 0, 0);
    if (deadline < today) {
        throw new httpError_1.HttpError(400, "Campaign deadline has passed");
    }
    if (input.is_recurring && !input.frequency) {
        throw new httpError_1.HttpError(400, "frequency is required for recurring donations");
    }
    const amountDec = new client_1.Prisma.Decimal(input.amount);
    const transactionId = `pending_${(0, node_crypto_1.randomUUID)()}`;
    const created = await database_1.prisma.$transaction(async (tx) => {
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
        let recurringId;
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
        const rec = await database_1.prisma.recurringDonation.findUniqueOrThrow({
            where: { id: created.recurringId },
        });
        await (0, recurringDonation_queue_1.scheduleRecurringDonationJob)(rec.id, rec.next_billing_date);
    }
    return created;
}
async function getDonationForDonor(donationId, donorId) {
    const donation = await database_1.prisma.donation.findFirst({
        where: { id: donationId, donor_id: donorId },
        include: {
            campaign: true,
            payment: true,
            recurring_donation: true,
        },
    });
    if (!donation) {
        throw new httpError_1.HttpError(404, "Donation not found");
    }
    return donation;
}
//# sourceMappingURL=donation.service.js.map