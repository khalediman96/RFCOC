import mongoose, { type Document } from "mongoose";
import type { Request } from "express";
import { RcocRequest } from "../models/RcocRequest.model.js";
import type { AuthUserPayload } from "../types/domain.types.js";
import type { BlockingHold } from "../models/RcocRequest.model.js";
import {
  dispatchNotification,
  notifyApGroup,
} from "./notification.service.js";
import { writeAudit } from "./audit.service.js";

type RcocDoc = Document & InstanceType<typeof RcocRequest>;

export function appendHeldForOpenCoc(rcoc: RcocDoc, holdStatus: BlockingHold) {
  rcoc.status = "WAITING_FOR_OPEN_COC";
  rcoc.approvalTrail.push({
    type: "HELD_FOR_OPEN_COC",
    at: new Date(),
    actorName: "System",
    metadata: { holdStatus },
  });
}

export async function notifyOpenCocHold(rcoc: RcocDoc) {
  await dispatchNotification({
    code: "NTF-RCOC-BA-007",
    userId: rcoc.createdByUserId.toString(),
    title: "Waiting for open CoC",
    body: `Request ${rcoc.requestNumber} is on hold until the household open CoC is no longer in a blocking status (home visit, wealth screening, or RMI).`,
    rcocRequestId: rcoc._id,
  });
}

export async function placeOnOpenCocHold(
  rcoc: RcocDoc,
  holdStatus: BlockingHold,
  options?: { clearApHolder?: boolean }
) {
  if (options?.clearApHolder) {
    rcoc.apHolderId = null;
  }
  appendHeldForOpenCoc(rcoc, holdStatus);
  await rcoc.save();
  await notifyOpenCocHold(rcoc);
}

export async function forwardRcocToApplications(
  req: Request,
  rcoc: RcocDoc,
  actor?: AuthUserPayload,
  options?: { comment?: string; notifyCreator?: boolean }
) {
  rcoc.status = "PENDING_AP_SECTION_HEAD";
  rcoc.apHolderId = null;
  rcoc.approvalTrail.push({
    type: "FORWARDED_TO_AP",
    at: new Date(),
    actorUserId: actor ? new mongoose.Types.ObjectId(actor.userId) : undefined,
    actorName: actor?.name ?? "System",
    comment: options?.comment,
  });
  await rcoc.save();

  await notifyApGroup(
    "NTF-RCOC-AP-001",
    "New RCOC in Applications queue",
    `Request ${rcoc.requestNumber} is awaiting review.`,
    rcoc._id
  );

  if (options?.notifyCreator !== false && actor) {
    await dispatchNotification({
      code: "NTF-RCOC-BA-004",
      userId: rcoc.createdByUserId.toString(),
      title: "Forwarded to Applications",
      body: `Request ${rcoc.requestNumber} was forwarded to Applications.`,
      rcocRequestId: rcoc._id,
    });
    await writeAudit(req, "BA_FORWARDED", "RcocRequest", rcoc._id.toString());
  }
}