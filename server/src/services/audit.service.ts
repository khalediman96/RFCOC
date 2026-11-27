import type { Request } from "express";
import { AuditLog } from "../models/AuditLog.model.js";

export async function writeAudit(
  req: Request | null,
  action: string,
  targetType: string,
  targetId: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  await AuditLog.create({
    action,
    userId: req?.user?.userId,
    targetType,
    targetId,
    metadata,
    ip: req?.ip,
  });
}