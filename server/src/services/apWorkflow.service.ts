import mongoose from "mongoose";
import type { Request } from "express";
import { Household } from "../models/Household.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthUserPayload } from "../types/domain.types.js";
import { evaluateOpenCocHold } from "./openCocWatcher.service.js";
import { placeOnOpenCocHold } from "./openCocHold.service.js";
import { hasNonBlockingOpenCoc } from "./openCocRouting.service.js";
import { createAndLinkCocForRcoc } from "./cocCreation.service.js";
import { dispatchNotification } from "./notification.service.js";
import { writeAudit } from "./audit.service.js";

export const apWorkflowService = {
  async pick(req: Request, rcocId: string, actor: AuthUserPayload) {
    const userId = new mongoose.Types.ObjectId(actor.userId);
    const updated = await RcocRequest.findOneAndUpdate(
      {
        _id: rcocId,
        status: "PENDING_AP_SECTION_HEAD",
        $or: [{ apHolderId: null }, { apHolderId: userId }],
      },
      {
        $set: { apHolderId: userId },
        $push: {
          approvalTrail: {
            type: "AP_PICKED",
            at: new Date(),
            actorUserId: userId,
            actorName: actor.name,
          },
        },
      },
      { new: true }
    );
    if (!updated) throw new ApiError(409, "Request unavailable or already picked");

    await dispatchNotification({
      code: "NTF-RCOC-AP-002",
      userId: actor.userId,
      title: "Request assigned to you",
      body: `You picked request ${updated.requestNumber}.`,
      rcocRequestId: updated._id,
    });
    await writeAudit(req, "AP_PICKED", "RcocRequest", rcocId);
    return updated;
  },

  async release(req: Request, rcocId: string, actor: AuthUserPayload) {
    const userId = new mongoose.Types.ObjectId(actor.userId);
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (rcoc.apHolderId?.toString() !== actor.userId) {
      throw new ApiError(403, "You do not hold this request");
    }

    rcoc.apHolderId = null;
    rcoc.approvalTrail.push({
      type: "AP_RELEASED",
      at: new Date(),
      actorUserId: userId,
      actorName: actor.name,
    });
    await rcoc.save();
    await writeAudit(req, "AP_RELEASED", "RcocRequest", rcocId);
    return rcoc;
  },

  async forceRelease(
    req: Request,
    rcocId: string,
    actor: AuthUserPayload,
    comment: string
  ) {
    if (!actor.permissions.includes("RCOC.ForceRelease.AP")) {
      throw new ApiError(403, "Supervisor only");
    }
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (!rcoc.apHolderId) throw new ApiError(400, "Request is not assigned");

    const previousHolder = rcoc.apHolderId.toString();
    rcoc.apHolderId = null;
    rcoc.approvalTrail.push({
      type: "AP_FORCE_RELEASED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(actor.userId),
      actorName: actor.name,
      comment,
      metadata: { previousHolder },
    });
    await rcoc.save();
    await writeAudit(req, "AP_FORCE_RELEASED", "RcocRequest", rcocId, { comment });
    return rcoc;
  },

  async approve(
    req: Request,
    rcocId: string,
    actor: AuthUserPayload,
    comment?: string
  ) {
    const userId = new mongoose.Types.ObjectId(actor.userId);
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (rcoc.status !== "PENDING_AP_SECTION_HEAD") {
      throw new ApiError(400, "Invalid status");
    }
    if (rcoc.apHolderId?.toString() !== actor.userId) {
      throw new ApiError(403, "Pick the request before approving");
    }

    rcoc.approvalTrail.push({
      type: "AP_APPROVED",
      at: new Date(),
      actorUserId: userId,
      actorName: actor.name,
      comment,
    });

    const household = await Household.findById(rcoc.householdId);
    const hold = await evaluateOpenCocHold(rcoc.householdId.toString());
    if (hold.held && hold.holdStatus) {
      await placeOnOpenCocHold(rcoc, hold.holdStatus, { clearApHolder: true });
      await writeAudit(req, "AP_APPROVED", "RcocRequest", rcocId);
      return { rcoc, coc: null };
    }

    if (household && hasNonBlockingOpenCoc(household)) {
      rcoc.status = "MERGED_INTO_OPEN_COC";
      rcoc.apHolderId = null;
      rcoc.approvalTrail.push({
        type: "MERGED_INTO_OPEN_COC",
        at: new Date(),
        actorName: "System",
        metadata: {
          openCocNumber: household.openCocNumber,
          openCocStatus: household.openCocStatus,
        },
      });
      await rcoc.save();

      await dispatchNotification({
        code: "NTF-RCOC-BA-007",
        userId: rcoc.createdByUserId.toString(),
        title: "Merged into open CoC",
        body: `Request ${rcoc.requestNumber} was merged into the household open CoC ${household.openCocNumber ?? ""}.`.trim(),
        rcocRequestId: rcoc._id,
      });
      await writeAudit(req, "AP_APPROVED", "RcocRequest", rcocId);
      return { rcoc, coc: null };
    }

    const { coc, cocNumber } = await createAndLinkCocForRcoc(rcoc);
    await rcoc.save();

    await dispatchNotification({
      code: "NTF-RCOC-AP-003",
      userId: rcoc.createdByUserId.toString(),
      title: "CoC created",
      body: `CoC ${cocNumber} was created for request ${rcoc.requestNumber}.`,
      rcocRequestId: rcoc._id,
    });
    await writeAudit(req, "AP_APPROVED", "RcocRequest", rcocId);
    return { rcoc, coc };
  },

  async reject(req: Request, rcocId: string, actor: AuthUserPayload, comment: string) {
    const userId = new mongoose.Types.ObjectId(actor.userId);
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (rcoc.status !== "PENDING_AP_SECTION_HEAD") {
      throw new ApiError(400, "Invalid status");
    }
    if (rcoc.apHolderId?.toString() !== actor.userId) {
      throw new ApiError(403, "Pick the request before rejecting");
    }

    rcoc.status = "REJECTED_BY_AP";
    rcoc.apHolderId = null;
    rcoc.approvalTrail.push({
      type: "AP_REJECTED",
      at: new Date(),
      actorUserId: userId,
      actorName: actor.name,
      comment,
    });
    await rcoc.save();

    await dispatchNotification({
      code: "NTF-RCOC-AP-004",
      userId: rcoc.createdByUserId.toString(),
      title: "Rejected by Applications",
      body: comment,
      rcocRequestId: rcoc._id,
    });
    await writeAudit(req, "AP_REJECTED", "RcocRequest", rcocId);
    return rcoc;
  },
};