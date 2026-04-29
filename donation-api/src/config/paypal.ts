import { getEnv } from "./env";

type PayPalSdk = {
  core: {
    LiveEnvironment: new (clientId: string, clientSecret: string) => object;
    SandboxEnvironment: new (clientId: string, clientSecret: string) => object;
    PayPalHttpClient: new (environment: object) => PayPalHttpClientInstance;
  };
  orders: {
    OrdersCreateRequest: new () => PayPalMutableRequest;
    OrdersCaptureRequest: new (orderId: string) => PayPalMutableRequest;
  };
};

type PayPalHttpClientInstance = {
  execute: (request: unknown) => Promise<{ result: PayPalCaptureResult }>;
};

type PayPalMutableRequest = {
  prefer: (value: string) => void;
  requestBody: (body: unknown) => void;
};

type PayPalCaptureResult = {
  id?: string;
  purchase_units?: Array<{
    reference_id?: string;
    payments?: { captures?: Array<{ id?: string }> };
  }>;
};

// eslint-disable-next-line @typescript-eslint/no-require-imports
const paypal = require("@paypal/checkout-server-sdk") as PayPalSdk;

export function getPayPalClient(): PayPalHttpClientInstance {
  const env = getEnv();
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
    throw new Error("PayPal credentials are not configured");
  }
  const environment =
    env.PAYPAL_MODE === "live"
      ? new paypal.core.LiveEnvironment(env.PAYPAL_CLIENT_ID, env.PAYPAL_CLIENT_SECRET)
      : new paypal.core.SandboxEnvironment(env.PAYPAL_CLIENT_ID, env.PAYPAL_CLIENT_SECRET);
  return new paypal.core.PayPalHttpClient(environment);
}

export function isPayPalConfigured(): boolean {
  const e = getEnv();
  return Boolean(e.PAYPAL_CLIENT_ID && e.PAYPAL_CLIENT_SECRET);
}

export function newPayPalOrdersCreateRequest(): PayPalMutableRequest {
  return new paypal.orders.OrdersCreateRequest();
}

export function newPayPalOrdersCaptureRequest(orderId: string): PayPalMutableRequest {
  return new paypal.orders.OrdersCaptureRequest(orderId);
}
