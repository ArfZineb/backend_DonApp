import { Router } from "express";
import * as paymentController from "../controllers/payment.controller";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { validate } from "../middlewares/validate";
import { paypalOrderSchema, stripeIntentSchema } from "../validators";

const router = Router();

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
router.post("/stripe/intent", authenticateJWT, validate(stripeIntentSchema), paymentController.stripeIntent);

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
router.post("/paypal/order", authenticateJWT, validate(paypalOrderSchema), paymentController.paypalOrder);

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
router.post("/paypal/capture/:orderId", authenticateJWT, paymentController.paypalCapture);

export default router;
