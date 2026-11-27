import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AuthUserPayload } from "../types/domain.types.js";

interface AccessPayload {
  sub: string;
  personaId: string;
  role: string;
  sector: string;
}

export const tokenService = {
  signAccess(user: AuthUserPayload): string {
    const payload: AccessPayload = {
      sub: user.userId,
      personaId: user.personaId,
      role: user.role,
      sector: user.sector,
    };
    const options: SignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES as SignOptions["expiresIn"] };
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
  },

  signRefresh(userId: string): string {
    const options: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES as SignOptions["expiresIn"] };
    return jwt.sign({ sub: userId, type: "refresh" }, env.JWT_REFRESH_SECRET, options);
  },

  verifyAccess(token: string): AccessPayload & jwt.JwtPayload {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessPayload & jwt.JwtPayload;
  },

  verifyRefresh(token: string): { sub: string } & jwt.JwtPayload {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as jwt.JwtPayload & {
      sub: string;
      type?: string;
    };
    if (payload.type !== "refresh") throw new Error("Invalid refresh token");
    return { sub: payload.sub };
  },
};