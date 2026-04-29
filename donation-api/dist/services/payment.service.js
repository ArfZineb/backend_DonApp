"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertPaymentOwner = assertPaymentOwner;
exports.createStripePaymentIntent = createStripePaymentIntent;
exports.handleStripeWebhook = handleStripeWebhook;
exports.createPayPalOrder = createPayPalOrder;
exports.capturePayPalOrder = capturePayPalOrder;
exports.finalizeSuccessfulPayment = finalizeSuccessfulPayment;
const env_1 = require("../config/env");
const database_1 = require("../config/database");
const stripe_1 = require("../config/stripe");
const httpError_1 = require("../utils/httpError");
const notification_service_1 = require("./notification.service");
const paypal_1 = require("../config/paypal");
async function assertPaymentOwner(userId, paymentId) {
    const payment = await database_1.prisma.payment.findFirst({
        where: { id: paymentId, user_id: userId },
    });
    if (!payment) {
        throw new httpError_1.HttpError(404, "Payment not found");
    }
    if (payment.status !== "pending") {
        throw new httpError_1.HttpError(400, "Payment is not pending");
    }
}
async function createStripePaymentIntent(userId, paymentId) {
    if (!(0, stripe_1.isStripeConfigured)()) {
        throw new httpError_1.HttpError(503, "Stripe is not configured");
    }
    await assertPaymentOwner(userId, paymentId);
    const payment = await database_1.prisma.payment.findUniqueOrThrow({
        where: { id: paymentId },
    });
    if (payment.provider !== "stripe") {
        throw new httpError_1.HttpError(400, "Payment is not a Stripe payment");
    }
    const stripe = (0, stripe_1.getStripe)();
    const amountCents = payment.amount.mul(100).toNumber();
    const intent = await stripe.paymentIntents.create({
        amount: Math.round(amountCents),
        currency: payment.currency.toLowerCase(),
        metadata: { paymentId: String(payment.id) },
        automatic_payment_methods: { enabled: true },
    });
    if (!intent.client_secret) {
        throw new httpError_1.HttpError(500, "Stripe did not return client secret");
    }
    return { clientSecret: intent.client_secret };
}
async function handleStripeWebhook(req) {
    const env = (0, env_1.getEnv)();
    const sig = req.headers["stripe-signature"];
    if (!env.STRIPE_WEBHOOK_SECRET || typeof sig !== "string") {
        throw new httpError_1.HttpError(400, "Missing Stripe webhook configuration or signature");
    }
    const raw = req.rawBody ?? (Buffer.isBuffer(req.body) ? req.body : undefined);
    if (!raw) {
        throw new httpError_1.HttpError(400, "Missing raw body");
    }
    const stripe = (0, stripe_1.getStripe)();
    let event;
    try {
        event = stripe.webhooks.constructEvent(raw, sig, env.STRIPE_WEBHOOK_SECRET);
    }
    catch {
        throw new httpError_1.HttpError(400, "Invalid Stripe signature");
    }
    if (event.type === "payment_intent.succeeded") {
        const pi = event.data.object;
        const paymentIdRaw = pi.metadata?.paymentId;
        if (!paymentIdRaw) {
            return;
        }
        const paymentId = Number(paymentIdRaw);
        if (!Number.isFinite(paymentId)) {
            return;
        }
        await finalizeSuccessfulPayment(paymentId, pi.id, undefined);
    }
}
async function createPayPalOrder(userId, paymentId) {
    if (!(0, paypal_1.isPayPalConfigured)()) {
        throw new httpError_1.HttpError(503, "PayPal is not configured");
    }
    await assertPaymentOwner(userId, paymentId);
    const payment = await database_1.prisma.payment.findUniqueOrThrow({
        where: { id: paymentId },
    });
    if (payment.provider !== "paypal") {
        throw new httpError_1.HttpError(400, "Payment is not a PayPal payment");
    }
    const client = (0, paypal_1.getPayPalClient)();
    const request = (0, paypal_1.newPayPalOrdersCreateRequest)();
    request.prefer("return=representation");
    request.requestBody({
        intent: "CAPTURE",
        purchase_units: [
            {
                reference_id: String(payment.id),
                amount: {
                    currency_code: payment.currency,
                    value: payment.amount.toFixed(2),
                },
            },
        ],
    });
    const order = await client.execute(request);
    const orderId = order.result.id;
    if (!orderId) {
        throw new httpError_1.HttpError(500, "PayPal order creation failed");
    }
    return { orderId };
}
async function capturePayPalOrder(userId, orderId) {
    if (!(0, paypal_1.isPayPalConfigured)()) {
        throw new httpError_1.HttpError(503, "PayPal is not configured");
    }
    const client = (0, paypal_1.getPayPalClient)();
    const request = (0, paypal_1.newPayPalOrdersCaptureRequest)(orderId);
    request.requestBody({});
    const capture = await client.execute(request);
    const purchaseUnits = capture.result.purchase_units;
    const ref = purchaseUnits?.[0]?.payments?.captures?.[0]?.id;
    const pu = purchaseUnits?.[0];
    const referenceId = pu?.reference_id;
    if (!referenceId) {
        throw new httpError_1.HttpError(400, "Missing payment reference on PayPal capture");
    }
    const paymentId = Number(referenceId);
    if (!Number.isFinite(paymentId)) {
        throw new httpError_1.HttpError(400, "Invalid payment reference");
    }
    await assertPaymentOwner(userId, paymentId);
    await finalizeSuccessfulPayment(paymentId, ref ?? orderId, undefined);
}
async function finalizeSuccessfulPayment(paymentId, transactionId, receiptUrl) {
    const result = await database_1.prisma.$transaction(async (tx) => {
        const pay = await tx.payment.findUnique({
            where: { id: paymentId },
            include: { donation: { include: { campaign: true } } },
        });
        if (!pay || pay.status === "success") {
            return null;
        }
        await tx.payment.update({
            where: { id: paymentId },
            data: {
                status: "success",
                transaction_id: transactionId,
                receipt_url: receiptUrl ?? undefined,
            },
        });
        if (pay.donation) {
            await tx.campaign.update({
                where: { id: pay.donation.campaign_id },
                data: {
                    raised_amount: { increment: pay.amount },
                },
            });
        }
        return pay;
    });
    if (!result?.donation) {
        return;
    }
    const campaignId = result.donation.campaign_id;
    const creatorId = result.donation.campaign.creator_id;
    await (0, notification_service_1.sendPushAndPersist)({
        userId: creatorId,
        type: "donation",
        title: "New donation",
        body: `Your campaign "${result.donation.campaign.title}" received a donation.`,
    });
    const fresh = await database_1.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (fresh && fresh.raised_amount.gte(fresh.goal_amount)) {
        await (0, notification_service_1.sendPushAndPersist)({
            userId: creatorId,
            type: "goal_reached",
            title: "Goal reached",
            body: `Your campaign "${fresh.title}" reached its funding goal.`,
        });
    }
}
//# sourceMappingURL=payment.service.js.map