"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPayPalClient = getPayPalClient;
exports.isPayPalConfigured = isPayPalConfigured;
exports.newPayPalOrdersCreateRequest = newPayPalOrdersCreateRequest;
exports.newPayPalOrdersCaptureRequest = newPayPalOrdersCaptureRequest;
const env_1 = require("./env");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const paypal = require("@paypal/checkout-server-sdk");
function getPayPalClient() {
    const env = (0, env_1.getEnv)();
    if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
        throw new Error("PayPal credentials are not configured");
    }
    const environment = env.PAYPAL_MODE === "live"
        ? new paypal.core.LiveEnvironment(env.PAYPAL_CLIENT_ID, env.PAYPAL_CLIENT_SECRET)
        : new paypal.core.SandboxEnvironment(env.PAYPAL_CLIENT_ID, env.PAYPAL_CLIENT_SECRET);
    return new paypal.core.PayPalHttpClient(environment);
}
function isPayPalConfigured() {
    const e = (0, env_1.getEnv)();
    return Boolean(e.PAYPAL_CLIENT_ID && e.PAYPAL_CLIENT_SECRET);
}
function newPayPalOrdersCreateRequest() {
    return new paypal.orders.OrdersCreateRequest();
}
function newPayPalOrdersCaptureRequest(orderId) {
    return new paypal.orders.OrdersCaptureRequest(orderId);
}
//# sourceMappingURL=paypal.js.map