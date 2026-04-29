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
const express_1 = require("express");
const paymentController = __importStar(require("../controllers/payment.controller"));
const authenticateJWT_1 = require("../middlewares/authenticateJWT");
const validate_1 = require("../middlewares/validate");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
/**
 * @openapi
 * /api/payments/stripe/intent:
 *   post:
 *     tags: [Payments]
 *     security: [{ bearerAuth: [] }]
 *     summary: Create Stripe PaymentIntent
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       503: { description: Stripe not configured }
 *       500: { description: Server error }
 */
router.post("/stripe/intent", authenticateJWT_1.authenticateJWT, (0, validate_1.validate)(validators_1.stripeIntentSchema), paymentController.stripeIntent);
/**
 * @openapi
 * /api/payments/paypal/order:
 *   post:
 *     tags: [Payments]
 *     security: [{ bearerAuth: [] }]
 *     summary: Create PayPal order
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       503: { description: PayPal not configured }
 *       500: { description: Server error }
 */
router.post("/paypal/order", authenticateJWT_1.authenticateJWT, (0, validate_1.validate)(validators_1.paypalOrderSchema), paymentController.paypalOrder);
/**
 * @openapi
 * /api/payments/paypal/capture/{orderId}:
 *   post:
 *     tags: [Payments]
 *     security: [{ bearerAuth: [] }]
 *     summary: Capture PayPal order
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.post("/paypal/capture/:orderId", authenticateJWT_1.authenticateJWT, paymentController.paypalCapture);
exports.default = router;
//# sourceMappingURL=payment.routes.js.map