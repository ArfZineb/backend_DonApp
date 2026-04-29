import { Router } from "express";
import * as categoryController from "../controllers/category.controller";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { isAdmin } from "../middlewares/isAdmin";
import { validate } from "../middlewares/validate";
import { createCategorySchema } from "../validators";

const router = Router();

/**
 * @openapi
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: List categories
 *     responses:
 *       200: { description: OK }
 *       429: { description: Too many requests }
 *       500: { description: Server error }
 */
router.get("/", categoryController.list);

/**
 * @openapi
 * /api/categories:
 *   post:
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     summary: Create category (admin)
 *     responses:
 *       201: { description: Created }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       409: { description: Conflict }
 *       500: { description: Server error }
 */
router.post("/", authenticateJWT, isAdmin, validate(createCategorySchema), categoryController.create);

export default router;
