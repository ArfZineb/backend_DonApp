import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { avatarUpload } from "../middlewares/uploadMiddleware";
import { validate } from "../middlewares/validate";
import { updateProfileSchema } from "../validators";

const router = Router();

router.use(authenticateJWT);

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
router.put("/me", validate(updateProfileSchema), userController.updateMe);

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
router.post("/me/avatar", avatarUpload.single("image"), userController.uploadAvatar);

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

export default router;
