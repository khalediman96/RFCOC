import type { Request, Response } from "express";
import { CoC } from "../models/CoC.model.js";
import { Household } from "../models/Household.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function trailApApproval(
  trail: Array<{ type: string; at: Date; actorName?: string | null }>
) {
  const entry = [...trail].reverse().find((e) => e.type === "AP_APPROVED");
  if (!entry) return null;
  return {
    name: entry.actorName ?? "Application Section Head",
    at: entry.at,
  };
}

export const cocController = {
  getByNumber: asyncHandler(async (req: Request, res: Response) => {
    const cocNumber = decodeURIComponent(String(req.params.cocNumber ?? "")).trim();
    if (!cocNumber) throw new ApiError(400, "CoC number is required");

    const household = await Household.findOne({ openCocNumber: cocNumber }).lean();
    const cocDoc = await CoC.findOne({ cocNumber }).lean();

    if (!household && !cocDoc) {
      throw new ApiError(404, "Open CoC not found");
    }

    const sspNumber = household?.sspNumber ?? cocDoc?.sspNumber;
    const resolvedHousehold =
      household ??
      (sspNumber ? await Household.findOne({ sspNumber }).lean() : null);

    if (!resolvedHousehold) {
      throw new ApiError(404, "Household for open CoC not found");
    }

    const householdId = resolvedHousehold._id;

    const linked = await RcocRequest.find({
      householdId,
      $or: [
        { requestNumber: cocNumber },
        { status: "MERGED_INTO_OPEN_COC" },
        ...(cocDoc?._id ? [{ linkedCocId: cocDoc._id }] : []),
      ],
    })
      .populate("createdByUserId", "name role")
      .sort({ createdAt: -1 })
      .lean();

    const linkedFiltered = linked.filter((r) => {
      if (r.requestNumber === cocNumber) return true;
      if (cocDoc && r.linkedCocId && String(r.linkedCocId) === String(cocDoc._id)) {
        return true;
      }
      if (r.status !== "MERGED_INTO_OPEN_COC") return false;
      const meta = [...(r.approvalTrail ?? [])]
        .reverse()
        .find((e) => e.type === "MERGED_INTO_OPEN_COC")?.metadata as
        | { openCocNumber?: string }
        | undefined;
      return !meta?.openCocNumber || meta.openCocNumber === cocNumber;
    });

    const reasons = Array.from(
      new Set(
        linkedFiltered
          .map((r) => r.requestType)
          .filter((t) => Boolean(t))
          .map((t) => String(t))
      )
    );

    const primary =
      linkedFiltered.find((r) => r.requestNumber === cocNumber) ??
      linkedFiltered.find((r) => r.status !== "MERGED_INTO_OPEN_COC") ??
      linkedFiltered[0];

    const createdBy =
      primary?.createdByUserId && typeof primary.createdByUserId === "object"
        ? (primary.createdByUserId as { name?: string; role?: string })
        : null;

    const hoh =
      resolvedHousehold.members?.find((m) => m.isHeadOfHousehold) ??
      resolvedHousehold.members?.[0];

    const linkedRequests = linkedFiltered.map((r) => {
      const ap = trailApApproval(
        (r.approvalTrail ?? []).map((e) => ({
          type: e.type,
          at: e.at,
          actorName: e.actorName ?? undefined,
        }))
      );
      const isMerged = r.status === "MERGED_INTO_OPEN_COC";
      return {
        _id: r._id.toString(),
        requestNumber: r.requestNumber,
        requestType: r.requestType ?? null,
        status: r.status,
        justification: r.justification ?? null,
        approvedByAp: ap
          ? { name: ap.name, at: new Date(ap.at).toISOString() }
          : null,
        howLinked: isMerged ? "mergedDuringQc" : "sourceRequest",
        infoChip: isMerged ? "newInformation" : "source",
      };
    });

    res.json({
      success: true,
      data: {
        cocNumber,
        status: resolvedHousehold.openCocStatus,
        sspNumber: resolvedHousehold.sspNumber,
        benefitId: resolvedHousehold.benefitId ?? cocDoc?.benefitId ?? null,
        monthlySupportAed: resolvedHousehold.monthlySupportAed ?? null,
        notEligibleAmountAed: 20000,
        household: {
          _id: householdId.toString(),
          sspNumber: resolvedHousehold.sspNumber,
          openCocStatus: resolvedHousehold.openCocStatus,
          openCocNumber: resolvedHousehold.openCocNumber,
          benefitId: resolvedHousehold.benefitId,
          monthlySupportAed: resolvedHousehold.monthlySupportAed,
          members: resolvedHousehold.members,
          applicationRejected: resolvedHousehold.applicationRejected,
        },
        applicantName: hoh?.fullName ?? "—",
        memberCount: resolvedHousehold.members?.length ?? 0,
        reasons,
        comments:
          primary?.justification?.trim() ||
          "This Change of Circumstances is being processed for the household. Linked Requests for CoC are listed below.",
        submittedBy: createdBy?.name ?? cocDoc?.submittedBy ?? "System",
        submittedChannel:
          createdBy?.role === "CASE_MANAGER"
            ? "caseManager"
            : createdBy?.role
              ? "portalUser"
              : "system",
        linkedRequests,
        process: {
          requestProcess: "cocFromAssessor",
          cocType: "cocRegular",
          status: resolvedHousehold.openCocStatus,
          waitingQueue: "QCCOCRegular_1",
          waitingAssignee: "QC reviewer 1",
        },
        assignedSince:
          primary?.createdAt != null
            ? new Date(primary.createdAt).toISOString()
            : cocDoc?.createdAt
              ? new Date(cocDoc.createdAt).toISOString()
              : null,
        channelLabel: "TAMM",
        applicationProcess: "newApplication",
        caseType: "requestForCoc",
      },
    });
  }),
};
