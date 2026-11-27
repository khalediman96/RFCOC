import type { Request, Response } from "express";
import { User } from "../models/User.model.js";
import { ROLE_PERMISSIONS } from "../types/domain.types.js";
import { tokenService } from "../services/token.service.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function refreshCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

export const authController = {
  gatewayLogin: asyncHandler(async (req: Request, res: Response) => {
    const { personaId } = req.body as { personaId: string };
    const user = await User.findOne({ personaId });
    if (!user) throw new ApiError(404, "Persona not found");

    const authUser = {
      userId: user._id.toString(),
      personaId: user.personaId,
      name: user.name,
      email: user.email,
      sector: user.sector,
      role: user.role,
      permissions: ROLE_PERMISSIONS[user.role],
      directSectionHeadId: user.directSectionHeadId?.toString() ?? null,
    };

    const accessToken = tokenService.signAccess(authUser);
    const refreshToken = tokenService.signRefresh(user._id.toString());

    res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());
    res.cookie(
      env.SESSION_COOKIE_NAME,
      JSON.stringify({ role: user.role, sector: user.sector, personaId }),
      sessionCookieOptions()
    );

    res.json({
      success: true,
      data: { accessToken, user: authUser },
    });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const token =
      req.cookies?.[env.REFRESH_COOKIE_NAME] ?? req.body?.refreshToken;
    if (!token) throw new ApiError(401, "Refresh token missing");

    const { sub } = tokenService.verifyRefresh(token);
    const user = await User.findById(sub);
    if (!user) {
      res.clearCookie(env.REFRESH_COOKIE_NAME);
      res.clearCookie(env.SESSION_COOKIE_NAME);
      throw new ApiError(401, "User not found");
    }

    const authUser = {
      userId: user._id.toString(),
      personaId: user.personaId,
      name: user.name,
      email: user.email,
      sector: user.sector,
      role: user.role,
      permissions: ROLE_PERMISSIONS[user.role],
      directSectionHeadId: user.directSectionHeadId?.toString() ?? null,
    };

    const accessToken = tokenService.signAccess(authUser);
    const refreshToken = tokenService.signRefresh(user._id.toString());
    res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());

    res.json({ success: true, data: { accessToken, user: authUser } });
  }),

  logout: asyncHandler(async (_req: Request, res: Response) => {
    res.clearCookie(env.REFRESH_COOKIE_NAME);
    res.clearCookie(env.SESSION_COOKIE_NAME);
    res.json({ success: true });
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    res.json({ success: true, data: req.user });
  }),

  personas: asyncHandler(async (_req: Request, res: Response) => {
    const visiblePersonaIds = [
      "cm-with-sh",
      "cm-no-sh",
      "ba-section-head",
      "ba-director",
      "ap-section-head",
    ];
    const users = await User.find({
      isGatewayDemo: true,
      personaId: { $in: visiblePersonaIds },
    }).sort({ sector: 1 });
    res.json({
      success: true,
      data: users.map((u) => ({
        personaId: u.personaId,
        name: u.name,
        gatewayLabel: u.gatewayLabel,
        gatewayDescription: u.gatewayDescription,
        sector: u.sector,
        role: u.role,
        permissions: ROLE_PERMISSIONS[u.role],
      })),
    });
  }),
};