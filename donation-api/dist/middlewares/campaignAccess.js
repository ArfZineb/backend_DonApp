"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCampaignGuard = exports.campaignOwnerOnly = void 0;
const campaign_service_1 = require("../services/campaign.service");
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
const isOwner_1 = require("./isOwner");
exports.campaignOwnerOnly = (0, isOwner_1.isOwner)(async (req) => (0, campaign_service_1.getCampaignOwnerId)(Number(req.params.id)));
exports.deleteCampaignGuard = (0, asyncHandler_1.asyncHandler)(async (req, res, next) => {
    if (!req.user) {
        (0, response_1.sendError)(res, 401, "Unauthorized");
        return;
    }
    const id = Number(req.params.id);
    const ownerId = await (0, campaign_service_1.getCampaignOwnerId)(id);
    if (ownerId === null) {
        (0, response_1.sendError)(res, 404, "Campaign not found");
        return;
    }
    if (ownerId !== req.user.userId && req.user.role !== "admin") {
        (0, response_1.sendError)(res, 403, "Forbidden");
        return;
    }
    next();
});
//# sourceMappingURL=campaignAccess.js.map