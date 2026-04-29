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
const authController = __importStar(require("../controllers/auth.controller"));
const validate_1 = require("../middlewares/validate");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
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
router.post("/register", (0, validate_1.validate)(validators_1.registerSchema), authController.register);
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
router.post("/login", (0, validate_1.validate)(validators_1.loginSchema), authController.login);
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
router.post("/refresh", (0, validate_1.validate)(validators_1.refreshSchema), authController.refresh);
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
router.post("/logout", (0, validate_1.validate)(validators_1.refreshSchema), authController.logout);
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
router.post("/oauth/google", (0, validate_1.validate)(validators_1.oauthSchema), authController.googleOAuth);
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
router.post("/oauth/facebook", (0, validate_1.validate)(validators_1.oauthSchema), authController.facebookOAuth);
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
router.post("/forgot-password", (0, validate_1.validate)(validators_1.forgotPasswordSchema), authController.forgotPassword);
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
router.post("/reset-password", (0, validate_1.validate)(validators_1.resetPasswordSchema), authController.resetPassword);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map