import type { ApprovalTrailEntry } from "@/types/rcoc.types";

export type ApprovalTrailRow = {
  id: string;
  actionKey: string;
  by: string;
  roleKey: string;
  at: string;
  comment?: string;
};

const CASE_MANAGER_TYPES = new Set(["CREATED", "DRAFT_SAVED", "SUBMITTED", "RESUBMITTED"]);
const BA_TYPES = new Set(["BA_APPROVED", "BA_RETURNED", "BA_REJECTED", "BA_REASSIGNED"]);
const AP_TYPES = new Set([
  "AP_PICKED",
  "AP_RELEASED",
  "AP_FORCE_RELEASED",
  "AP_APPROVED",
  "AP_REJECTED",
  "FORWARDED_TO_AP",
]);
const SYSTEM_TYPES = new Set(["HELD_FOR_OPEN_COC", "HOLD_RELEASED", "COC_CREATED"]);

export function roleKeyForTrailEntry(entry: ApprovalTrailEntry): string {
  if (entry.actorName === "System" || SYSTEM_TYPES.has(entry.type)) return "system";
  if (entry.type === "BA_REASSIGNED") return "baDirector";
  if (BA_TYPES.has(entry.type)) return "baSectionHead";
  if (AP_TYPES.has(entry.type)) return "apSectionHead";
  if (CASE_MANAGER_TYPES.has(entry.type)) return "caseManager";
  return "caseManager";
}

export function sortTrailNewestFirst(trail: ApprovalTrailEntry[]): ApprovalTrailEntry[] {
  return [...trail].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export function trailToDisplayRows(trail: ApprovalTrailEntry[]): ApprovalTrailRow[] {
  return sortTrailNewestFirst(trail).map((entry, index) => ({
    id: `${entry.type}-${entry.at}-${index}`,
    actionKey: trailActionKey(entry.type),
    by: entry.actorName ?? "—",
    roleKey: roleKeyForTrailEntry(entry),
    at: entry.at,
    comment: entry.comment?.trim() || undefined,
  }));
}

function trailActionKey(type: string): string {
  const map: Record<string, string> = {
    CREATED: "created",
    DRAFT_SAVED: "draftSaved",
    SUBMITTED: "submitted",
    RESUBMITTED: "resubmitted",
    BA_APPROVED: "baApproved",
    BA_RETURNED: "returned",
    BA_REJECTED: "baRejected",
    BA_REASSIGNED: "baReassigned",
    FORWARDED_TO_AP: "forwardedAp",
    HELD_FOR_OPEN_COC: "heldOpenCoc",
    HOLD_RELEASED: "holdReleased",
    AP_PICKED: "apPicked",
    AP_RELEASED: "apReleased",
    AP_FORCE_RELEASED: "apForceReleased",
    AP_APPROVED: "apApproved",
    AP_REJECTED: "apRejected",
    MERGED_INTO_OPEN_COC: "mergedOpenCoc",
    COC_CREATED: "cocCreated",
    DRAFT_CANCELLED: "draftCancelled",
  };
  return map[type] ?? "generic";
}