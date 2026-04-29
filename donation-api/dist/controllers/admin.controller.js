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
exports.patchReport = exports.listReports = exports.setCampaignStatus = exports.listCampaigns = exports.verifyUser = exports.banUser = exports.listUsers = void 0;
const adminService = __importStar(require("../services/admin.service"));
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
exports.listUsers = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await adminService.listAllUsers(req);
    (0, response_1.sendSuccess)(res, result);
});
exports.banUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    await adminService.banUser(id);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "User banned");
});
exports.verifyUser = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    await adminService.verifyUserKyc(id);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "User verified");
});
exports.listCampaigns = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await adminService.listAllCampaigns(req);
    (0, response_1.sendSuccess)(res, result);
});
exports.setCampaignStatus = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    await adminService.setCampaignStatus(id, req.body.status);
    (0, response_1.sendSuccess)(res, { ok: true });
});
exports.listReports = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const result = await adminService.listReports(req);
    (0, response_1.sendSuccess)(res, result);
});
exports.patchReport = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = Number(req.params.id);
    await adminService.updateReportStatus(id, req.body.status);
    (0, response_1.sendSuccess)(res, { ok: true });
});
//# sourceMappingURL=admin.controller.js.map