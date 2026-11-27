import type { ApprovalTrailEntry, RcocRequest, RcocStatus } from "@/types/rcoc.types";

/** Figma “Post submission pages” (41:10623) view keys */
export type RcocOutcomeViewKey =
  | "pendingBaSh"
  | "returned"
  | "rejected"
  | "waitingOpenCoc"
  | "mergedOpenCoc"
  | "cocUnderQc"
  | "cocCreated";

const COMMENT_EVENT_TYPES = new Set([
  "BA_RETURNED",
  "BA_REJECTED",
  "AP_REJECTED",
]);

export function resolveRcocOutcomeView(rcoc: RcocRequest): RcocOutcomeViewKey | null {
  const status = rcoc.status;
  if (status === "IN_PREPARATION") return null;

  if (status === "PENDING_BA_SECTION_HEAD") return "pendingBaSh";
  if (status === "RETURNED_TO_CM") return "returned";
  if (status === "REJECTED_BY_BA" || status === "REJECTED_BY_AP") return "rejected";
  if (status === "PENDING_AP_SECTION_HEAD") return "cocUnderQc";
  if (status === "COC_CREATED") return "cocCreated";
  if (status === "WAITING_FOR_OPEN_COC") return "waitingOpenCoc";
  if (status === "MERGED_INTO_OPEN_COC") return "mergedOpenCoc";

  return null;
}

export function outcomeViewForStatus(status: RcocStatus): RcocOutcomeViewKey | null {
  const map: Partial<Record<RcocStatus, RcocOutcomeViewKey>> = {
    PENDING_BA_SECTION_HEAD: "pendingBaSh",
    RETURNED_TO_CM: "returned",
    REJECTED_BY_BA: "rejected",
    REJECTED_BY_AP: "rejected",
    WAITING_FOR_OPEN_COC: "waitingOpenCoc",
    MERGED_INTO_OPEN_COC: "mergedOpenCoc",
    PENDING_AP_SECTION_HEAD: "cocUnderQc",
    COC_CREATED: "cocCreated",
  };
  return map[status] ?? null;
}

export function trailComments(trail: ApprovalTrailEntry[]): ApprovalTrailEntry[] {
  return trail.filter(
    (e) => COMMENT_EVENT_TYPES.has(e.type) && Boolean(e.comment?.trim())
  );
}

const REJECTION_TYPES = new Set(["BA_REJECTED", "AP_REJECTED"]);

/** Latest rejection comment for the header alert (Figma rejected banner). */
export function latestRejectionComment(trail: ApprovalTrailEntry[]): string | null {
  const rejections = trail.filter(
    (e) => REJECTION_TYPES.has(e.type) && Boolean(e.comment?.trim())
  );
  if (!rejections.length) return null;
  const latest = rejections.reduce((a, b) => (a.at >= b.at ? a : b));
  return latest.comment?.trim() ?? null;
}