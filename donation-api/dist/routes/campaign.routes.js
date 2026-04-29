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
const campaignController = __importStar(require("../controllers/campaign.controller"));
const authenticateJWT_1 = require("../middlewares/authenticateJWT");
const campaignAccess_1 = require("../middlewares/campaignAccess");
const isKYCVerified_1 = require("../middlewares/isKYCVerified");
const optionalAuthenticateJWT_1 = require("../middlewares/optionalAuthenticateJWT");
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
const validate_1 = require("../middlewares/validate");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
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
router.post("/", authenticateJWT_1.authenticateJWT, isKYCVerified_1.isKYCVerified, (0, validate_1.validate)(validators_1.createCampaignSchema), campaignController.create);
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
router.get("/:id", optionalAuthenticateJWT_1.optionalAuthenticateJWT, campaignController.getOne);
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
router.put("/:id", authenticateJWT_1.authenticateJWT, campaignAccess_1.campaignOwnerOnly, (0, validate_1.validate)(validators_1.updateCampaignSchema), campaignController.update);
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
router.delete("/:id", authenticateJWT_1.authenticateJWT, campaignAccess_1.deleteCampaignGuard, campaignController.remove);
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
router.post("/:id/cover", authenticateJWT_1.authenticateJWT, campaignAccess_1.campaignOwnerOnly, uploadMiddleware_1.campaignCoverUpload.single("image"), campaignController.uploadCover);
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
router.post("/:id/updates", authenticateJWT_1.authenticateJWT, campaignAccess_1.campaignOwnerOnly, (0, validate_1.validate)(validators_1.campaignUpdateSchema), campaignController.postUpdate);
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
router.post("/:id/comments", authenticateJWT_1.authenticateJWT, (0, validate_1.validate)(validators_1.commentSchema), campaignController.postComment);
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
router.post("/:id/report", authenticateJWT_1.authenticateJWT, (0, validate_1.validate)(validators_1.reportSchema), campaignController.report);
exports.default = router;
//# sourceMappingURL=campaign.routes.js.map