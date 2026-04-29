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
const userController = __importStar(require("../controllers/user.controller"));
const authenticateJWT_1 = require("../middlewares/authenticateJWT");
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
const validate_1 = require("../middlewares/validate");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
router.use(authenticateJWT_1.authenticateJWT);
/**
 * @openapi
 * /users/me:
 *   get:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: Current user profile
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       404: { description: Not found }
 *       500: { description: Server error }
 */
router.get("/me", userController.me);
/**
 * @openapi
 * /users/me:
 *   put:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: Update profile
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.put("/me", (0, validate_1.validate)(validators_1.updateProfileSchema), userController.updateMe);
/**
 * @openapi
 * /users/me:
 *   delete:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: GDPR anonymize account
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.delete("/me", userController.deleteMe);
/**
 * @openapi
 * /users/me/export:
 *   get:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: GDPR data export
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.get("/me/export", userController.exportMe);
/**
 * @openapi
 * /users/me/avatar:
 *   post:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: Upload avatar (multipart field "image")
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.post("/me/avatar", uploadMiddleware_1.avatarUpload.single("image"), userController.uploadAvatar);
/**
 * @openapi
 * /users/me/donations:
 *   get:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: Donation history
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.get("/me/donations", userController.myDonations);
/**
 * @openapi
 * /users/me/notifications:
 *   get:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: List notifications
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.get("/me/notifications", userController.myNotifications);
/**
 * @openapi
 * /users/me/notifications/{id}/read:
 *   patch:
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     summary: Mark notification read
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       404: { description: Not found }
 *       500: { description: Server error }
 */
router.patch("/me/notifications/:id/read", userController.readNotification);
exports.default = router;
//# sourceMappingURL=user.routes.js.map