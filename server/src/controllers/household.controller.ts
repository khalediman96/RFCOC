import type { Request, Response } from "express";
import { Household } from "../models/Household.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { normalizeId } from "../utils/normalizeId.js";
import { writeAudit } from "../services/audit.service.js";
import { isBlockingHold } from "../services/openCocWatcher.service.js";
import {
  findOrCreateDevHouseholdBySsp,
  isSspLookup,
  normalizeSspLookup,
} from "../services/devHousehold.service.js";

export const householdController = {
  search: asyncHandler(async (req: Request, res: Response) => {
    const q = String(req.query.q ?? "");
    const normalized = normalizeId(q);

    let household = await Household.findOne({ sspNumber: q.trim() });
    if (!household && isSspLookup(q)) {
      const canonical = normalizeSspLookup(q);
      if (canonical) {
        household = await Household.findOne({ sspNumber: canonical });
      }
    }
    if (!household && isSspLookup(q)) {
      household = await findOrCreateDevHouseholdBySsp(q);
    }
    if (!household && /^\d{15}$/.test(normalized)) {
      household = await Household.findOne({ "members.emiratesId": normalized });
    }
    if (!household) throw new ApiError(404, "Household not found");

    await writeAudit(req, "HOUSEHOLD_SEARCH", "Household", household._id.toString(), {
      q,
    });

    const terminal = ["COC_CREATED", "REJECTED_BY_BA", "REJECTED_BY_AP"] as const;
    const activeRcocRequests = await RcocRequest.find({
      householdId: household._id,
      status: { $nin: [...terminal] },
    })
      .select("requestNumber status _id")
      .sort({ createdAt: -1 })
      .lean();

    const openRcoc = activeRcocRequests[0];

    res.json({
      success: true,
      data: {
        household,
        eligibility: {
          applicationRejected: household.applicationRejected,
          openCocHold: isBlockingHold(household.openCocStatus)
            ? household.openCocStatus
            : null,
          hasOpenRcoc: activeRcocRequests.length > 0,
          openRcocRequestNumber: openRcoc?.requestNumber,
          activeRcocRequests: activeRcocRequests.map((r) => ({
            _id: r._id.toString(),
            requestNumber: r.requestNumber,
            status: r.status,
          })),
        },
      },
    });
  }),
};