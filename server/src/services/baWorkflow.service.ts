import mongoose from "mongoose";
import type { Request } from "express";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthUserPayload } from "../types/domain.types.js";
import { evaluateOpenCocHold } from "./openCocWatcher.service.js";
import {
  forwardRcocToApplications,
  placeOnOpenCocHold,
} from "./openCocHold.service.js";
import {
  dispatchNotification,
} from "./notification.service.js";
import { writeAudit } from "./audit.service.js";

export const baWorkflowService = {
  async approve(req: Request, rcocId: string, actor: AuthUserPayload) {
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (rcoc.status !== "PENDING_BA_SECTION_HEAD") {
      throw new ApiError(400, "Invalid status for BA approval");
    }
    const isOwner =
      actor.role === "BA_SECTION_HEAD" &&
      (rcoc.assignedBaSectionHeadId?.toString() === actor.userId ||
        rcoc.createdByUserId.toString() === actor.userId);
    if (!isOwner) throw new ApiError(403, "Not assigned to this request");

    const hold = await evaluateOpenCocHold(rcoc.householdId.toString());
    rcoc.approvalTrail.push({
      type: "BA_APPROVED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(actor.userId),
      actorName: actor.name,
    });

    if (hold.held && hold.holdStatus) {
      await placeOnOpenCocHold(rcoc, hold.holdStatus);
      await writeAudit(req, "BA_HELD", "RcocRequest", rcoc._id.toString(), hold);
      return rcoc;
    }

    await forwardRcocToApplications(req, rcoc, actor);
    return rcoc;
  },

  async sendBack(req: Request, rcocId: string, actor: AuthUserPayload, comment: string) {
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (rcoc.status !== "PENDING_BA_SECTION_HEAD") {
      throw new ApiError(400, "Invalid status");
    }

    rcoc.status = "RETURNED_TO_CM";
    rcoc.approvalTrail.push({
      type: "BA_RETURNED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(actor.userId),
      actorName: actor.name,
      comment,
    });
    await rcoc.save();

    await dispatchNotification({
      code: "NTF-RCOC-BA-002",
      userId: rcoc.createdByUserId.toString(),
      title: "Request returned",
      body: comment,
      rcocRequestId: rcoc._id,
    });
    await writeAudit(req, "BA_RETURNED", "RcocRequest", rcoc._id.toString());
    return rcoc;
  },

  async reject(req: Request, rcocId: string, actor: AuthUserPayload, comment: string) {
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (rcoc.status !== "PENDING_BA_SECTION_HEAD") {
      throw new ApiError(400, "Invalid status");
    }

    rcoc.status = "REJECTED_BY_BA";
    rcoc.approvalTrail.push({
      type: "BA_REJECTED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(actor.userId),
      actorName: actor.name,
      comment,
    });
    await rcoc.save();

    await dispatchNotification({
      code: "NTF-RCOC-BA-003",
      userId: rcoc.createdByUserId.toString(),
      title: "Request rejected by BA",
      body: comment,
      rcocRequestId: rcoc._id,
    });
    await writeAudit(req, "BA_REJECTED", "RcocRequest", rcoc._id.toString());
    return rcoc;
  },

  async reassign(
    req: Request,
    rcocId: string,
    actor: AuthUserPayload,
    newSectionHeadId: string,
    comment: string
  ) {
    if (actor.role !== "BA_DIRECTOR") throw new ApiError(403, "Director only");
    const rcoc = await RcocRequest.findById(rcocId);
    if (!rcoc) throw new ApiError(404, "Request not found");
    if (!["PENDING_BA_SECTION_HEAD", "RETURNED_TO_CM"].includes(rcoc.status)) {
      throw new ApiError(400, "Cannot reassign in current status");
    }

    const newHead = await User.findById(newSectionHeadId);
    if (!newHead || newHead.role !== "BA_SECTION_HEAD") {
      throw new ApiError(400, "Invalid section head");
    }

    const previousHeadId = rcoc.assignedBaSectionHeadId;
    rcoc.assignedBaSectionHeadId = newHead._id;
    if (rcoc.status === "RETURNED_TO_CM") {
      rcoc.status = "PENDING_BA_SECTION_HEAD";
    }
    rcoc.approvalTrail.push({
      type: "BA_REASSIGNED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(actor.userId),
      actorName: actor.name,
      comment,
      metadata: { newSectionHeadId },
    });
    await rcoc.save();

    await dispatchNotification({
      code: "NTF-RCOC-BA-005",
      userId: newHead._id.toString(),
      recipientEmail: newHead.email,
      title: "Request reassigned",
      body: comment,
      rcocRequestId: rcoc._id,
    });
    if (previousHeadId) {
      const prev = await User.findById(previousHeadId);
      if (prev) {
        await dispatchNotification({
          code: "NTF-RCOC-BA-005",
          recipientEmail: prev.email,
          ccEmailOnly: true,
          title: "Request reassigned (CC)",
          body: comment,
          rcocRequestId: rcoc._id,
        });
      }
    }
    await writeAudit(req, "BA_REASSIGNED", "RcocRequest", rcoc._id.toString());
    return rcoc;
  },

  async getReportingMatrix() {
    const cms = await User.find({ role: "CASE_MANAGER" });
    const heads = await User.find({ role: "BA_SECTION_HEAD" });
    return cms.map((cm) => ({
      caseManagerId: cm._id.toString(),
      caseManagerName: cm.name,
      directSectionHeadId: cm.directSectionHeadId?.toString() ?? null,
      directSectionHeadName:
        heads.find((h) => h._id.equals(cm.directSectionHeadId))?.name ?? null,
    }));
  },

  async updateReportingMatrix(
    assignments: { caseManagerId: string; directSectionHeadId: string | null }[]
  ) {
    for (const row of assignments) {
      await User.findByIdAndUpdate(row.caseManagerId, {
        directSectionHeadId: row.directSectionHeadId,
      });
    }
    return baWorkflowService.getReportingMatrix();
  },
};