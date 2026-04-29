import type { Request, Response } from "express";
import * as paymentService from "../services/payment.service";
import { HttpError } from "../utils/httpError";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/response";

export const stripeIntent = asyncHandler(async (req: Request, res: Response) => {
  const { clientSecret } = await paymentService.createStripePaymentIntent(req.user!.userId, req.body.paymentId);
  sendSuccess(res, { clientSecret });
});

export const stripeWebhook = asyncHandler(async (req: Request, res: Response) => {
  await paymentService.handleStripeWebhook(req);
  sendSuccess(res, { received: true });
});

export const paypalOrder = asyncHandler(async (req: Request, res: Response) => {
  const { orderId } = await paymentService.createPayPalOrder(req.user!.userId, req.body.paymentId);
  sendSuccess(res, { orderId });
});

export const paypalCapture = asyncHandler(async (req: Request, res: Response) => {
  const raw = req.params.orderId;
  const orderId = Array.isArray(raw) ? raw[0] : raw;
  if (!orderId) {
    throw new HttpError(400, "Missing order id");
  }
  await paymentService.capturePayPalOrder(req.user!.userId, orderId);
  sendSuccess(res, { ok: true }, 200, "Payment captured");
});
