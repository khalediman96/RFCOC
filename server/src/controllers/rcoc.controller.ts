import mongoose from "mongoose";
import type { Request, Response } from "express";
import { Household } from "../models/Household.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  aggregateTabCounts,
  buildListQuery,
  buildVisibilityFilter,
} from "../services/rcocQuery.service.js";
import { nextSequence } from "../services/sequence.service.js";
import { evaluateOpenCocHold } from "../services/openCocWatcher.service.js";
import {
  appendHeldForOpenCoc,
  notifyOpenCocHold,
} from "../services/openCocHold.service.js";
import {
  dispatchNotification,
  notifyApGroup,
} from "../services/notification.service.js";
import { writeAudit } from "../services/audit.service.js";
import { normalizeId } from "../utils/normalizeId.js";

function extractFamilyEids(body: Record<string, unknown>): string[] {
  const ids: string[] = [];
  const hoh = body.hohReplacement as Record<string, string> | undefined;
  if (hoh?.currentHoHEmiratesId) ids.push(normalizeId(hoh.currentHoHEmiratesId));
  if (hoh?.newHoHEmiratesId) ids.push(normalizeId(hoh.newHoHEmiratesId));
  const beneficiaries = body.beneficiaries as { memberEmiratesId: string }[] | undefined;
  beneficiaries?.forEach((b) => ids.push(normalizeId(b.memberEmiratesId)));
  const emp = body.empowerment as { memberEmiratesId?: string } | undefined;
  if (emp?.memberEmiratesId) ids.push(normalizeId(emp.memberEmiratesId));
  return [...new Set(ids)];
}

async function resolveAssignedSectionHead(creatorId: string) {
  const creator = await User.findById(creatorId);
  if (!creator) return null;
  if (creator.role === "BA_SECTION_HEAD") return creator._id;
  return creator.directSectionHeadId ?? null;
}

export const rcocController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const { status, bucket, q, group, segment, page = 1, limit = 20 } = req.query;
    const filter = buildListQuery(req.user, {
      status: status ? String(status) : undefined,
      bucket: bucket ? String(bucket) : undefined,
      q: q ? String(q) : undefined,
      group: group as "all" | "unassigned" | "mine" | undefined,
      segment: segment as "my" | "team" | "other" | undefined,
    });
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total, tabCounts] = await Promise.all([
      RcocRequest.find(filter)
        .populate("householdId")
        .populate("assignedBaSectionHeadId", "name")
        .populate({
          path: "createdByUserId",
          select: "name role directSectionHeadId",
          populate: { path: "directSectionHeadId", select: "name" },
        })
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      RcocRequest.countDocuments(filter),
      aggregateTabCounts(req.user, {
        segment: segment as "my" | "team" | "other" | undefined,
      }),
    ]);
    res.json({
      success: true,
      data: { items, total, page: Number(page), limit: Number(limit), tabCounts },
    });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const rcoc = await RcocRequest.findById(String(req.params.id))
      .populate("householdId")
      .populate("assignedBaSectionHeadId", "name")
      .populate({
        path: "createdByUserId",
        select: "name role directSectionHeadId",
        populate: { path: "directSectionHeadId", select: "name" },
      });
    if (!rcoc) throw new ApiError(404, "Not found");

    const visibility = buildVisibilityFilter(req.user);
    const allowed = await RcocRequest.exists({ _id: rcoc._id, ...visibility });
    if (!allowed) throw new ApiError(403, "Not visible for your role");

    await writeAudit(req, "RCOC_VIEW", "RcocRequest", rcoc._id.toString());
    res.json({ success: true, data: rcoc });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    if (!req.user.permissions.includes("RCOC.Create")) {
      throw new ApiError(403, "Cannot create");
    }

    const household = await Household.findById(req.body.householdId);
    if (!household) throw new ApiError(404, "Household not found");
    if (household.applicationRejected) {
      throw new ApiError(400, "Application rejected for this household");
    }

    const familyMemberEids = extractFamilyEids(req.body);
    const rcoc = await RcocRequest.create({
      status: "IN_PREPARATION",
      ...req.body,
      householdId: household._id,
      sspNumber: household.sspNumber,
      familyMemberEids,
      createdByUserId: req.user.userId,
      requestNumber: await nextSequence("RCOC"),
      approvalTrail: [
        {
          type: "CREATED",
          at: new Date(),
          actorUserId: new mongoose.Types.ObjectId(req.user.userId),
          actorName: req.user.name,
        },
      ],
    });

    await writeAudit(req, "RCOC_CREATED", "RcocRequest", rcoc._id.toString());
    res.status(201).json({ success: true, data: rcoc });
  }),

  updateDraft: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const rcoc = await RcocRequest.findById(String(req.params.id));
    if (!rcoc) throw new ApiError(404, "Not found");
    if (rcoc.createdByUserId.toString() !== req.user.userId) {
      throw new ApiError(403, "Only creator can edit draft");
    }
    if (!["IN_PREPARATION", "RETURNED_TO_CM"].includes(rcoc.status)) {
      throw new ApiError(400, "Not editable");
    }

    Object.assign(rcoc, req.body);
    if (req.body) {
      rcoc.familyMemberEids = extractFamilyEids(req.body);
    }
    rcoc.approvalTrail.push({
      type: "DRAFT_SAVED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(req.user.userId),
      actorName: req.user.name,
    });
    await rcoc.save();
    res.json({ success: true, data: rcoc });
  }),

  cancelDraft: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const rcoc = await RcocRequest.findById(String(req.params.id));
    if (!rcoc) throw new ApiError(404, "Not found");
    if (rcoc.status !== "IN_PREPARATION") throw new ApiError(400, "Only drafts");
    if (rcoc.createdByUserId.toString() !== req.user.userId) {
      throw new ApiError(403, "Only creator");
    }

    await writeAudit(req, "DRAFT_CANCELLED", "RcocRequest", rcoc._id.toString());
    await rcoc.deleteOne();
    res.json({ success: true });
  }),

  submit: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const rcoc = await RcocRequest.findById(String(req.params.id));
    if (!rcoc) throw new ApiError(404, "Not found");
    if (rcoc.status !== "IN_PREPARATION") throw new ApiError(400, "Invalid status");
    if (!rcoc.justification?.trim()) {
      throw new ApiError(400, "Justification required");
    }

    const assigned = await resolveAssignedSectionHead(req.user.userId);
    if (req.user.role === "CASE_MANAGER" && !assigned) {
      throw new ApiError(
        400,
        "You have no direct Section Head in the reporting matrix, so the Request for CoC cannot be submitted. Save it as a draft and ask Beneficiary Affairs to update the matrix."
      );
    }

    if (!rcoc.requestNumber) {
      rcoc.requestNumber = await nextSequence("RCOC");
    }
    rcoc.submittedAt = new Date();
    rcoc.assignedBaSectionHeadId = assigned;

    let notifyHoldAfterSave = false;
    if (req.user.role === "BA_SECTION_HEAD") {
      const hold = await evaluateOpenCocHold(rcoc.householdId.toString());
      rcoc.approvalTrail.push({
        type: "SUBMITTED",
        at: new Date(),
        actorUserId: new mongoose.Types.ObjectId(req.user.userId),
        actorName: req.user.name,
      });
      if (hold.held && hold.holdStatus) {
        appendHeldForOpenCoc(rcoc, hold.holdStatus);
        notifyHoldAfterSave = true;
      } else {
        rcoc.status = "PENDING_AP_SECTION_HEAD";
        rcoc.apHolderId = null;
        rcoc.approvalTrail.push({ type: "FORWARDED_TO_AP", at: new Date(), actorName: "System" });
        await notifyApGroup(
          "NTF-RCOC-AP-001",
          "New RCOC in Applications queue",
          `Request ${rcoc.requestNumber} is awaiting review.`,
          rcoc._id
        );
      }
    } else {
      rcoc.status = "PENDING_BA_SECTION_HEAD";
      rcoc.approvalTrail.push({
        type: "SUBMITTED",
        at: new Date(),
        actorUserId: new mongoose.Types.ObjectId(req.user.userId),
        actorName: req.user.name,
      });
      if (assigned) {
        await dispatchNotification({
          code: "NTF-RCOC-BA-001",
          userId: assigned.toString(),
          title: "New RCOC submitted",
          body: `Request ${rcoc.requestNumber} awaits your approval.`,
          rcocRequestId: rcoc._id,
        });
      }
    }

    await rcoc.save();
    if (notifyHoldAfterSave) {
      await notifyOpenCocHold(rcoc);
    }
    await writeAudit(req, "RCOC_SUBMITTED", "RcocRequest", rcoc._id.toString());
    res.json({ success: true, data: rcoc });
  }),

  resubmit: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const rcoc = await RcocRequest.findById(String(req.params.id));
    if (!rcoc) throw new ApiError(404, "Not found");
    if (rcoc.status !== "RETURNED_TO_CM") throw new ApiError(400, "Not returned");
    if (!rcoc.justification?.trim()) {
      throw new ApiError(400, "Justification required");
    }

    rcoc.approvalTrail.push({
      type: "RESUBMITTED",
      at: new Date(),
      actorUserId: new mongoose.Types.ObjectId(req.user.userId),
      actorName: req.user.name,
    });

    let notifyHoldAfterResubmit = false;
    if (req.user.role === "BA_SECTION_HEAD") {
      const hold = await evaluateOpenCocHold(rcoc.householdId.toString());
      if (hold.held && hold.holdStatus) {
        appendHeldForOpenCoc(rcoc, hold.holdStatus);
        notifyHoldAfterResubmit = true;
      } else {
        rcoc.status = "PENDING_AP_SECTION_HEAD";
        rcoc.apHolderId = null;
        rcoc.approvalTrail.push({ type: "FORWARDED_TO_AP", at: new Date(), actorName: "System" });
        await notifyApGroup(
          "NTF-RCOC-AP-001",
          "New RCOC in Applications queue",
          `Request ${rcoc.requestNumber} is awaiting review.`,
          rcoc._id
        );
      }
    } else {
      rcoc.status = "PENDING_BA_SECTION_HEAD";
    }

    await rcoc.save();
    if (notifyHoldAfterResubmit) {
      await notifyOpenCocHold(rcoc);
    }

    if (rcoc.assignedBaSectionHeadId && req.user.role !== "BA_SECTION_HEAD") {
      await dispatchNotification({
        code: "NTF-RCOC-BA-001",
        userId: rcoc.assignedBaSectionHeadId.toString(),
        title: "RCOC resubmitted",
        body: `Request ${rcoc.requestNumber} was resubmitted.`,
        rcocRequestId: rcoc._id,
      });
    }

    res.json({ success: true, data: rcoc });
  }),
};