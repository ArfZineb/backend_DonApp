import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { isAdmin } from "../middlewares/isAdmin";
import { validate } from "../middlewares/validate";
import { adminCampaignStatusSchema, adminReportStatusSchema } from "../validators";

const router = Router();

router.use(authenticateJWT, isAdmin);

/**
 * @openapi
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     summary: List users
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
router.get("/users", adminController.listUsers);

router.patch("/users/:id/ban", adminController.banUser);
router.patch("/users/:id/verify", adminController.verifyUser);
router.get("/campaigns", adminController.listCampaigns);

/**
 * @openapi
 * /api/admin/campaigns/{id}/status:
 *   patch:
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     summary: Update campaign status
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *       500: { description: Server error }
 */
router.patch(
  "/campaigns/:id/status",
  validate(adminCampaignStatusSchema),
  adminController.setCampaignStatus,
);

router.get("/reports", adminController.listReports);

/**
 * @openapi
 * /api/admin/reports/{id}:
 *   patch:
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     summary: Update report status
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *       500: { description: Server error }
 */
router.patch("/reports/:id", validate(adminReportStatusSchema), adminController.patchReport);

export default router;
