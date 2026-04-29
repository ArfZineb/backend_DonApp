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
const adminController = __importStar(require("../controllers/admin.controller"));
const authenticateJWT_1 = require("../middlewares/authenticateJWT");
const isAdmin_1 = require("../middlewares/isAdmin");
const validate_1 = require("../middlewares/validate");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
router.use(authenticateJWT_1.authenticateJWT, isAdmin_1.isAdmin);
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
router.patch("/campaigns/:id/status", (0, validate_1.validate)(validators_1.adminCampaignStatusSchema), adminController.setCampaignStatus);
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
router.patch("/reports/:id", (0, validate_1.validate)(validators_1.adminReportStatusSchema), adminController.patchReport);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map