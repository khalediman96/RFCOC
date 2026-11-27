import type { RequestHandler } from "express";
import { tokenService } from "../services/token.service.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ROLE_PERMISSIONS } from "../types/domain.types.js";

export const authenticate: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required");
    }
    const token = header.slice(7);
    const payload = tokenService.verifyAccess(token);
    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, "User not found");

    req.user = {
      userId: user._id.toString(),
      personaId: user.personaId,
      name: user.name,
      email: user.email,
      sector: user.sector,
      role: user.role,
      permissions: ROLE_PERMISSIONS[user.role] ?? user.permissions,
      directSectionHeadId: user.directSectionHeadId?.toString() ?? null,
    };
    next();
  } catch (err) {
    next(err);
  }
};