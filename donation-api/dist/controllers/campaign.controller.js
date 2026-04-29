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
exports.report = exports.postComment = exports.listComments = exports.postUpdate = exports.listUpdates = exports.listDonations = exports.uploadCover = exports.remove = exports.update = exports.getOne = exports.create = exports.list = void 0;
const campaignService = __importStar(require("../services/campaign.service"));
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
exports.list = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await campaignService.listActiveCampaigns(req);
    (0, response_1.sendSuccess)(res, result);
});
exports.create = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const c = await campaignService.createCampaign(req.user.userId, req.body);
    (0, response_1.sendSuccess)(res, c, 201, "Campaign created");
});
exports.getOne = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const c = await campaignService.getCampaignById(id, req.user?.userId, req.user?.role);
    (0, response_1.sendSuccess)(res, c);
});
exports.update = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const c = await campaignService.updateCampaign(id, req.body);
    (0, response_1.sendSuccess)(res, c, 200, "Campaign updated");
});
exports.remove = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    await campaignService.deleteCampaign(id);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "Campaign deleted");
});
exports.uploadCover = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const file = req.file;
    if (!file?.path) {
        (0, response_1.sendError)(res, 400, "No file uploaded");
        return;
    }
    await campaignService.setCampaignCover(id, file.path);
    (0, response_1.sendSuccess)(res, { cover_image_url: file.path });
});
exports.listDonations = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const result = await campaignService.listCampaignDonations(req, id);
    (0, response_1.sendSuccess)(res, result);
});
exports.listUpdates = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const result = await campaignService.listCampaignUpdates(req, id);
    (0, response_1.sendSuccess)(res, result);
});
exports.postUpdate = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const u = await campaignService.createCampaignUpdate(id, req.body.title, req.body.content, req.body.media_url);
    (0, response_1.sendSuccess)(res, u, 201, "Update posted");
});
exports.listComments = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const result = await campaignService.listComments(req, id);
    (0, response_1.sendSuccess)(res, result);
});
exports.postComment = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const c = await campaignService.addComment(req.user.userId, id, req.body.content);
    (0, response_1.sendSuccess)(res, c, 201, "Comment added");
});
exports.report = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    const r = await campaignService.reportCampaign(req.user.userId, id, req.body.reason);
    (0, response_1.sendSuccess)(res, r, 201, "Report submitted");
});
//# sourceMappingURL=campaign.controller.js.map