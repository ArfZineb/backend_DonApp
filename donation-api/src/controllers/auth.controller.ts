import type { Response } from "express";
import type { Request } from "express";
import * as authService from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/response";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, expiresAt } = await authService.registerUser(req.body);
  sendSuccess(
    res,
    {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
      accessToken,
      refreshToken,
      expiresAt,
    },
    201,
    "Registered successfully",
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, expiresAt } = await authService.loginUser(req.body);
  sendSuccess(res, {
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

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, expiresAt } = await authService.refreshSession(req.body.refreshToken);
  sendSuccess(res, {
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

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logoutUser(req.body.refreshToken);
  sendSuccess(res, { ok: true }, 200, "Logged out");
});

export const googleOAuth = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, expiresAt } = await authService.oauthWithFirebase(
    req.body.idToken,
    "google",
  );
  sendSuccess(res, {
    user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
    accessToken,
    refreshToken,
    expiresAt,
  });
});

export const facebookOAuth = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, expiresAt } = await authService.oauthWithFirebase(
    req.body.idToken,
    "facebook",
  );
  sendSuccess(res, {
    user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
    accessToken,
    refreshToken,
    expiresAt,
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.requestPasswordReset(req.body.email);
  sendSuccess(res, { ok: true }, 200, "If an account exists, reset instructions were sent");
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPasswordWithToken(req.body.token, req.body.password);
  sendSuccess(res, { ok: true }, 200, "Password updated");
});
