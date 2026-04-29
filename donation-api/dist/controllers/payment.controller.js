"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.paypalCapture = exports.paypalOrder = exports.stripeWebhook = exports.stripeIntent = void 0;
const paymentService = __importStar(require("../services/payment.service"));
const httpError_1 = require("../utils/httpError");
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
exports.stripeIntent = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { clientSecret } = await paymentService.createStripePaymentIntent(req.user.userId, req.body.paymentId);
    (0, response_1.sendSuccess)(res, { clientSecret });
});
exports.stripeWebhook = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    await paymentService.handleStripeWebhook(req);
    (0, response_1.sendSuccess)(res, { received: true });
});
exports.paypalOrder = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { orderId } = await paymentService.createPayPalOrder(req.user.userId, req.body.paymentId);
    (0, response_1.sendSuccess)(res, { orderId });
});
exports.paypalCapture = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const raw = req.params.orderId;
    const orderId = Array.isArray(raw) ? raw[0] : raw;
    if (!orderId) {
        throw new httpError_1.HttpError(400, "Missing order id");
    }
    await paymentService.capturePayPalOrder(req.user.userId, orderId);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "Payment captured");
});
//# sourceMappingURL=payment.controller.js.map