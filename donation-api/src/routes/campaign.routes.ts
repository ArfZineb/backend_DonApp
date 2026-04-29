import { Router } from "express";
import * as campaignController from "../controllers/campaign.controller";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { campaignOwnerOnly, deleteCampaignGuard } from "../middlewares/campaignAccess";
import { isKYCVerified } from "../middlewares/isKYCVerified";
import { optionalAuthenticateJWT } from "../middlewares/optionalAuthenticateJWT";
import { campaignCoverUpload } from "../middlewares/uploadMiddleware";
import { validate } from "../middlewares/validate";
import {
  campaignUpdateSchema,
  commentSchema,
  createCampaignSchema,
  reportSchema,
  updateCampaignSchema,
} from "../validators";

const router = Router();

/**
 * @openapi
 * /campaigns:
 *   get:
 *     tags: [Campaigns]
 *     summary: List active campaigns
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: category
 *         schema: { type: integer }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [newest, oldest] }
 *     responses:
 *       200: { description: OK }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.get("/", campaignController.list);

/**
 * @openapi
 * /campaigns:
 *   post:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Create campaign (KYC verified creators)
 *     responses:
 *       201: { description: Created }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       403: { description: KYC required }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.post(
  "/",
  authenticateJWT,
  isKYCVerified,
  validate(createCampaignSchema),
  campaignController.create,
);

/**
 * @openapi
 * /campaigns/{id}:
 *   get:
 *     tags: [Campaigns]
 *     summary: Campaign detail
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.get("/:id", optionalAuthenticateJWT, campaignController.getOne);

/**
 * @openapi
 * /campaigns/{id}:
 *   put:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Update own campaign
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.put(
  "/:id",
  authenticateJWT,
  campaignOwnerOnly,
  validate(updateCampaignSchema),
  campaignController.update,
);

/**
 * @openapi
 * /campaigns/{id}:
 *   delete:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Delete campaign (owner or admin)
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.delete("/:id", authenticateJWT, deleteCampaignGuard, campaignController.remove);

/**
 * @openapi
 * /campaigns/{id}/cover:
 *   post:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Upload cover image (field "image")
 *     responses:
 *       200: { description: OK }
 *       400: { description: Bad request }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
router.post(
  "/:id/cover",
  authenticateJWT,
  campaignOwnerOnly,
  campaignCoverUpload.single("image"),
  campaignController.uploadCover,
);

router.get("/:id/donations", campaignController.listDonations);
router.get("/:id/updates", campaignController.listUpdates);

/**
 * @openapi
 * /campaigns/{id}/updates:
 *   post:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Post campaign update (owner)
 *     responses:
 *       201: { description: Created }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
router.post(
  "/:id/updates",
  authenticateJWT,
  campaignOwnerOnly,
  validate(campaignUpdateSchema),
  campaignController.postUpdate,
);

router.get("/:id/comments", campaignController.listComments);

/**
 * @openapi
 * /campaigns/{id}/comments:
 *   post:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Add comment
 *     responses:
 *       201: { description: Created }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.post(
  "/:id/comments",
  authenticateJWT,
  validate(commentSchema),
  campaignController.postComment,
);

/**
 * @openapi
 * /campaigns/{id}/report:
 *   post:
 *     tags: [Campaigns]
 *     security: [{ bearerAuth: [] }]
 *     summary: Report campaign
 *     responses:
 *       201: { description: Created }
 *       401: { description: Unauthorized }
 *       500: { description: Server error }
 */
router.post("/:id/report", authenticateJWT, validate(reportSchema), campaignController.report);

export default router;
