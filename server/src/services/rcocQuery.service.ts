import mongoose from "mongoose";
import type { AuthUserPayload, RcocStatus } from "../types/domain.types.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { normalizeId } from "../utils/normalizeId.js";

const BA_STATUSES: RcocStatus[] = [
  "IN_PREPARATION",
  "PENDING_BA_SECTION_HEAD",
  "RETURNED_TO_CM",
  "WAITING_FOR_OPEN_COC",
  "PENDING_AP_SECTION_HEAD",
  "MERGED_INTO_OPEN_COC",
  "COC_CREATED",
  "REJECTED_BY_BA",
  "REJECTED_BY_AP",
];

const AP_STATUSES: RcocStatus[] = [
  "PENDING_AP_SECTION_HEAD",
  "MERGED_INTO_OPEN_COC",
  "COC_CREATED",
  "REJECTED_BY_AP",
];

export function buildVisibilityFilter(user: AuthUserPayload): Record<string, unknown> {
  const userId = new mongoose.Types.ObjectId(user.userId);

  switch (user.role) {
    case "CASE_MANAGER":
      return { createdByUserId: userId };
    case "BA_SECTION_HEAD":
      return {
        $or: [
          { createdByUserId: userId },
          { assignedBaSectionHeadId: userId },
        ],
      };
    case "BA_DIRECTOR":
      return { status: { $ne: "IN_PREPARATION" } };
    case "AP_SECTION_HEAD":
    case "AP_SUPERVISOR":
      return { status: { $in: AP_STATUSES } };
    default:
      return { _id: null };
  }
}

export function applyBaShListSegment(
  filter: Record<string, unknown>,
  user: AuthUserPayload,
  segment?: "my" | "team" | "other"
): void {
  if (user.role !== "BA_SECTION_HEAD" || !segment) return;

  const userId = new mongoose.Types.ObjectId(user.userId);

  if (segment === "other") {
    for (const key of Object.keys(filter)) delete filter[key];
    filter.status = { $ne: "IN_PREPARATION" };
    filter.assignedBaSectionHeadId = { $exists: true, $nin: [null, userId] };
    filter.createdByUserId = { $ne: userId };
    return;
  }

  const baseOr = filter.$or as Record<string, unknown>[] | undefined;
  delete filter.$or;
  switch (segment) {
    case "my":
      filter.createdByUserId = userId;
      break;
    case "team":
      filter.assignedBaSectionHeadId = userId;
      filter.createdByUserId = { $ne: userId };
      break;
    default:
      if (baseOr) filter.$or = baseOr;
  }
}

const CM_BUCKETS: Record<string, RcocStatus[]> = {
  drafts_returned: ["IN_PREPARATION", "RETURNED_TO_CM"],
  in_progress: [
    "PENDING_BA_SECTION_HEAD",
    "WAITING_FOR_OPEN_COC",
    "PENDING_AP_SECTION_HEAD",
    "MERGED_INTO_OPEN_COC",
  ],
  closed: ["COC_CREATED", "REJECTED_BY_BA", "REJECTED_BY_AP"],
};

const BA_SH_BUCKETS: Record<string, RcocStatus[]> = {
  drafts_returned: ["RETURNED_TO_CM"],
  in_progress: [
    "PENDING_BA_SECTION_HEAD",
    "WAITING_FOR_OPEN_COC",
    "PENDING_AP_SECTION_HEAD",
    "MERGED_INTO_OPEN_COC",
  ],
  closed: ["COC_CREATED", "REJECTED_BY_BA", "REJECTED_BY_AP"],
};

/** CM unsubmitted drafts are out of scope for BA Section Head queues. */
export function applyBaShListExclusions(
  filter: Record<string, unknown>,
  user: AuthUserPayload
): void {
  if (user.role !== "BA_SECTION_HEAD") return;
  const userId = new mongoose.Types.ObjectId(user.userId);
  const clause = {
    $or: [{ status: { $ne: "IN_PREPARATION" } }, { createdByUserId: userId }],
  };
  filter.$and = [...((filter.$and as unknown[]) ?? []), clause];
}

export function buildListQuery(
  user: AuthUserPayload,
  options: {
    status?: string;
    bucket?: string;
    q?: string;
    group?: "all" | "unassigned" | "mine";
    segment?: "my" | "team" | "other";
  }
): Record<string, unknown> {
  const userId = new mongoose.Types.ObjectId(user.userId);
  const filter: Record<string, unknown> = buildVisibilityFilter(user);

  applyBaShListSegment(filter, user, options.segment);
  applyBaShListExclusions(filter, user);

  const listUsesCmBuckets =
    user.role === "CASE_MANAGER" || user.role === "BA_SECTION_HEAD";
  const bucketMap =
    user.role === "BA_SECTION_HEAD" ? BA_SH_BUCKETS : CM_BUCKETS;

  if (listUsesCmBuckets && options.status && options.status !== "all") {
    filter.status = options.status;
  } else if (
    listUsesCmBuckets &&
    options.bucket &&
    options.bucket !== "all" &&
    bucketMap[options.bucket]
  ) {
    filter.status = { $in: bucketMap[options.bucket] };
  } else if (user.sector === "BA" && options.status && options.status !== "all") {
    filter.status = options.status;
  }

  if (user.sector === "AP" || user.role === "AP_SECTION_HEAD" || user.role === "AP_SUPERVISOR") {
    if (options.status && options.status !== "all") {
      filter.status = options.status;
    }
    if (options.group === "unassigned") {
      filter.status = "PENDING_AP_SECTION_HEAD";
      filter.apHolderId = null;
    }
    if (options.group === "mine") {
      filter.apHolderId = userId;
    }
  }

  if (options.q) {
    const q = options.q.trim();
    const normalized = normalizeId(q);
    const or: Record<string, unknown>[] = [
      { requestNumber: { $regex: q, $options: "i" } },
      { sspNumber: { $regex: q, $options: "i" } },
    ];
    if (/^\d{15}$/.test(normalized)) {
      or.push({ familyMemberEids: normalized });
    }
    filter.$and = [...((filter.$and as unknown[]) ?? []), { $or: or }];
  }

  return filter;
}

export async function aggregateTabCounts(
  user: AuthUserPayload,
  options?: { segment?: "my" | "team" | "other" }
): Promise<Record<string, number>> {
  const base = buildVisibilityFilter(user);
  applyBaShListSegment(base, user, options?.segment);
  applyBaShListExclusions(base, user);
  const statuses =
    user.sector === "AP" || user.role.startsWith("AP")
      ? AP_STATUSES
      : BA_STATUSES;

  const pipeline = [
    { $match: base },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ];

  const rows = await RcocRequest.aggregate(pipeline);
  const counts: Record<string, number> = { all: 0 };
  for (const s of statuses) counts[s] = 0;
  for (const row of rows) {
    counts[row._id as string] = row.count;
    counts.all += row.count;
  }
  return counts;
}