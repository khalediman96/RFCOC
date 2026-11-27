import { z } from "zod";

export const emiratesIdSchema = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^\d{15}$/.test(v), "Emirates ID must be 15 digits");

export const attachmentSchema = z.object({
  mimeType: z.enum(["application/pdf", "image/png", "image/jpeg", "image/jpg"]),
  size: z.number().max(5 * 1024 * 1024),
});