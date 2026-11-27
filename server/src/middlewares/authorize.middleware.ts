import type { RequestHandler } from "express";
import type { Permission, Role } from "../types/domain.types.js";
import { ApiError } from "../utils/ApiError.js";

export const requirePermissions =
  (...required: Permission[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new ApiError(401, "Authentication required");
    const hasAll = required.every((p) => req.user!.permissions.includes(p));
    if (!hasAll) throw new ApiError(403, "Insufficient permissions");
    next();
  };

export const requireRoles =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw new ApiError(401, "Authentication required");
    if (!roles.includes(req.user.role)) throw new ApiError(403, "Role not allowed");
    next();
  };