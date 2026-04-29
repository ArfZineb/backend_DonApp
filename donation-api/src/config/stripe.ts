import Stripe from "stripe";
import { getEnv } from "./env";

let stripe: ReturnType<typeof Stripe> | undefined;

export function getStripe(): ReturnType<typeof Stripe> {
  if (!stripe) {
    const secret = getEnv().STRIPE_SECRET_KEY;
    if (!secret) {
      throw new Error("STRIPE_SECRET_KEY is not configured");
    }
    stripe = Stripe(secret);
  }
  return stripe;
}

export function isStripeConfigured(): boolean {
  return Boolean(getEnv().STRIPE_SECRET_KEY);
}
