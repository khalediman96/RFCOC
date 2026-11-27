import { z } from "zod";

export const gatewayLoginSchema = z.object({
  personaId: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().optional(),
});