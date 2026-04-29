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
exports.resetPassword = exports.forgotPassword = exports.facebookOAuth = exports.googleOAuth = exports.logout = exports.refresh = exports.login = exports.register = void 0;
const authService = __importStar(require("../services/auth.service"));
const asyncHandler_1 = require("../utils/asyncHandler");
const response_1 = require("../utils/response");
exports.register = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { user, accessToken, refreshToken, expiresAt } = await authService.registerUser(req.body);
    (0, response_1.sendSuccess)(res, {
        user: {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
        },
        accessToken,
        refreshToken,
        expiresAt,
    }, 201, "Registered successfully");
});
exports.login = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { user, accessToken, refreshToken, expiresAt } = await authService.loginUser(req.body);
    (0, response_1.sendSuccess)(res, {
        user: {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
        },
        accessToken,
        refreshToken,
        expiresAt,
    });
});
exports.refresh = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { user, accessToken, refreshToken, expiresAt } = await authService.refreshSession(req.body.refreshToken);
    (0, response_1.sendSuccess)(res, {
        user: {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
        },
        accessToken,
        refreshToken,
        expiresAt,
    });
});
exports.logout = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    await authService.logoutUser(req.body.refreshToken);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "Logged out");
});
exports.googleOAuth = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { user, accessToken, refreshToken, expiresAt } = await authService.oauthWithFirebase(req.body.idToken, "google");
    (0, response_1.sendSuccess)(res, {
        user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
        accessToken,
        refreshToken,
        expiresAt,
    });
});
exports.facebookOAuth = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { user, accessToken, refreshToken, expiresAt } = await authService.oauthWithFirebase(req.body.idToken, "facebook");
    (0, response_1.sendSuccess)(res, {
        user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
        accessToken,
        refreshToken,
        expiresAt,
    });
});
exports.forgotPassword = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    await authService.requestPasswordReset(req.body.email);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "If an account exists, reset instructions were sent");
});
exports.resetPassword = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    await authService.resetPasswordWithToken(req.body.token, req.body.password);
    (0, response_1.sendSuccess)(res, { ok: true }, 200, "Password updated");
});
//# sourceMappingURL=auth.controller.js.map