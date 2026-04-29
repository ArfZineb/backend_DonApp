import { Prisma } from "@prisma/client";
import type { Request } from "express";
import { getEnv } from "../config/env";
import { prisma } from "../config/database";
import { getStripe, isStripeConfigured } from "../config/stripe";
import { HttpError } from "../utils/httpError";
import { sendPushAndPersist } from "./notification.service";
import {
  getPayPalClient,
  isPayPalConfigured,
  newPayPalOrdersCaptureRequest,
  newPayPalOrdersCreateRequest,
} from "../config/paypal";

export async function assertPaymentOwner(userId: number, paymentId: number): Promise<void> {
  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, user_id: userId },
  });
  if (!payment) {
    throw new HttpError(404, "Payment not found");
  }
  if (payment.status !== "pending") {
    throw new HttpError(400, "Payment is not pending");
  }
}

export async function createStripePaymentIntent(userId: number, paymentId: number): Promise<{ clientSecret: string }> {
  if (!isStripeConfigured()) {
    throw new HttpError(503, "Stripe is not configured");
  }
  await assertPaymentOwner(userId, paymentId);
  const payment = await prisma.payment.findUniqueOrThrow({
    where: { id: paymentId },
  });
  if (payment.provider !== "stripe") {
    throw new HttpError(400, "Payment is not a Stripe payment");
  }
  const stripe = getStripe();
  const amountCents = payment.amount.mul(100).toNumber();
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amountCents),
    currency: payment.currency.toLowerCase(),
    metadata: { paymentId: String(payment.id) },
    automatic_payment_methods: { enabled: true },
  });
  if (!intent.client_secret) {
    throw new HttpError(500, "Stripe did not return client secret");
  }
  return { clientSecret: intent.client_secret };
}

export async function handleStripeWebhook(req: Request): Promise<void> {
  const env = getEnv();
  const sig = req.headers["stripe-signature"];
  if (!env.STRIPE_WEBHOOK_SECRET || typeof sig !== "string") {
    throw new HttpError(400, "Missing Stripe webhook configuration or signature");
  }
  const raw = req.rawBody ?? (Buffer.isBuffer(req.body) ? req.body : undefined);
  if (!raw) {
    throw new HttpError(400, "Missing raw body");
  }
  const stripe = getStripe();
  let event: { type: string; data: { object: { id: string; metadata?: Record<string, string> } } };
  try {
    event = stripe.webhooks.constructEvent(raw, sig, env.STRIPE_WEBHOOK_SECRET) as typeof event;
  } catch {
    throw new HttpError(400, "Invalid Stripe signature");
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

export async function createPayPalOrder(userId: number, paymentId: number): Promise<{ orderId: string }> {
  if (!isPayPalConfigured()) {
    throw new HttpError(503, "PayPal is not configured");
  }
  await assertPaymentOwner(userId, paymentId);
  const payment = await prisma.payment.findUniqueOrThrow({
    where: { id: paymentId },
  });
  if (payment.provider !== "paypal") {
    throw new HttpError(400, "Payment is not a PayPal payment");
  }
  const client = getPayPalClient();
  const request = newPayPalOrdersCreateRequest();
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
    throw new HttpError(500, "PayPal order creation failed");
  }
  return { orderId };
}

export async function capturePayPalOrder(userId: number, orderId: string): Promise<void> {
  if (!isPayPalConfigured()) {
    throw new HttpError(503, "PayPal is not configured");
  }
  const client = getPayPalClient();
  const request = newPayPalOrdersCaptureRequest(orderId);
  request.requestBody({});
  const capture = await client.execute(request);
  const purchaseUnits = capture.result.purchase_units;
  const ref = purchaseUnits?.[0]?.payments?.captures?.[0]?.id;
  const pu = purchaseUnits?.[0];
  const referenceId = pu?.reference_id;
  if (!referenceId) {
    throw new HttpError(400, "Missing payment reference on PayPal capture");
  }
  const paymentId = Number(referenceId);
  if (!Number.isFinite(paymentId)) {
    throw new HttpError(400, "Invalid payment reference");
  }
  await assertPaymentOwner(userId, paymentId);
  await finalizeSuccessfulPayment(paymentId, ref ?? orderId, undefined);
}

export async function finalizeSuccessfulPayment(
  paymentId: number,
  transactionId: string,
  receiptUrl: string | undefined,
): Promise<void> {
  const result = await prisma.$transaction(async (tx) => {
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
  await sendPushAndPersist({
    userId: creatorId,
    type: "donation",
    title: "New donation",
    body: `Your campaign "${result.donation.campaign.title}" received a donation.`,
  });
  const fresh = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (fresh && fresh.raised_amount.gte(fresh.goal_amount)) {
    await sendPushAndPersist({
      userId: creatorId,
      type: "goal_reached",
      title: "Goal reached",
      body: `Your campaign "${fresh.title}" reached its funding goal.`,
    });
  }
}
