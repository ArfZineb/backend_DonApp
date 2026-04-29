import type { Request, Response } from "express";
import * as donationService from "../services/donation.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/response";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as {
    campaign_id: number;
    amount: number;
    is_anonymous: boolean;
    is_recurring: boolean;
    message?: string;
    provider: "stripe" | "paypal";
    frequency?: "monthly" | "quarterly" | "annually";
  };
  const created = await donationService.createDonation({
    donorId: req.user!.userId,
    campaignId: body.campaign_id,
    amount: body.amount,
    is_anonymous: body.is_anonymous,
    is_recurring: body.is_recurring,
    message: body.message,
    provider: body.provider,
    frequency: body.frequency,
  });
  sendSuccess(res, created, 201, "Donation initiated; complete payment with Stripe or PayPal");
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const d = await donationService.getDonationForDonor(id, req.user!.userId);
  sendSuccess(res, d);
});
