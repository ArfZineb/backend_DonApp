import { Router } from "express";
import * as donationController from "../controllers/donation.controller";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { validate } from "../middlewares/validate";
import { createDonationSchema } from "../validators";

const router = Router();

router.use(authenticateJWT);

/**
 * @openapi
 * /api/donations:
 *   post:
 *     tags: [Donations]
 *     security: [{ bearerAuth: [] }]
 *     summary: Create donation and pending payment
 *     responses:
 *       201: { description: Created }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post("/", validate(createDonationSchema), donationController.create);

/**
 * @openapi
 * /api/donations/{id}:
 *   get:
 *     tags: [Donations]
 *     security: [{ bearerAuth: [] }]
 *     summary: Donation detail (donor only)
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       404: { description: Not found }
 *       500: { description: Server error }
 */
router.get("/:id", donationController.getOne);

export default router;
