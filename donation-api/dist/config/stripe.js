"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStripe = getStripe;
exports.isStripeConfigured = isStripeConfigured;
const stripe_1 = __importDefault(require("stripe"));
const env_1 = require("./env");
let stripe;
function getStripe() {
    if (!stripe) {
        const secret = (0, env_1.getEnv)().STRIPE_SECRET_KEY;
        if (!secret) {
            throw new Error("STRIPE_SECRET_KEY is not configured");
        }
        stripe = (0, stripe_1.default)(secret);
    }
    return stripe;
}
function isStripeConfigured() {
    return Boolean((0, env_1.getEnv)().STRIPE_SECRET_KEY);
}
//# sourceMappingURL=stripe.js.map