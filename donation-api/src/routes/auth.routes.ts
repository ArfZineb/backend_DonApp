import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { validate } from "../middlewares/validate";
import {
  forgotPasswordSchema,
  loginSchema,
  oauthSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validators";

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, full_name]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               full_name: { type: string }
 *               phone: { type: string }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Bad request }
 *       409: { description: Email already registered }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/register", validate(registerSchema), authController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/login", validate(loginSchema), authController.login);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Refresh access token
 *     responses:
 *       200: { description: OK }
 *       401: { description: Invalid refresh token }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/refresh", validate(refreshSchema), authController.refresh);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Revoke refresh token
 *     responses:
 *       200: { description: OK }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/logout", validate(refreshSchema), authController.logout);

/**
 * @openapi
 * /auth/oauth/google:
 *   post:
 *     tags: [Auth]
 *     summary: Firebase Google OAuth
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [idToken]
 *             properties:
 *               idToken: { type: string }
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       503: { description: OAuth not configured }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/oauth/google", validate(oauthSchema), authController.googleOAuth);

/**
 * @openapi
 * /auth/oauth/facebook:
 *   post:
 *     tags: [Auth]
 *     summary: Firebase Facebook OAuth
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       503: { description: OAuth not configured }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/oauth/facebook", validate(oauthSchema), authController.facebookOAuth);

/**
 * @openapi
 * /auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request password reset email
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/forgot-password", validate(forgotPasswordSchema), authController.forgotPassword);

/**
 * @openapi
 * /auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password with token
 *     responses:
 *       200: { description: OK }
 *       400: { description: Invalid token }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);

export default router;
