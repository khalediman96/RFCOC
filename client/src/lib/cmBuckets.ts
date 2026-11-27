import type { RcocStatus } from "@/types/rcoc.types";

export type CmListBucket = "all" | "drafts_returned" | "in_progress" | "closed";

export const CM_BUCKET_STATUSES: Record<CmListBucket, RcocStatus[] | null> = {
  all: null,
  drafts_returned: ["IN_PREPARATION", "RETURNED_TO_CM"],
  in_progress: [
    "PENDING_BA_SECTION_HEAD",
    "WAITING_FOR_OPEN_COC",
    "PENDING_AP_SECTION_HEAD",
    "MERGED_INTO_OPEN_COC",
  ],
  closed: ["COC_CREATED", "REJECTED_BY_BA", "REJECTED_BY_AP"],
};

export const CM_BUCKET_KEYS: CmListBucket[] = [
  "all",
  "drafts_returned",
  "in_progress",
  "closed",
];

export const BA_SH_BUCKET_STATUSES: Record<CmListBucket, RcocStatus[] | null> = {
  all: null,
  drafts_returned: ["RETURNED_TO_CM"],
  in_progress: [
    "PENDING_BA_SECTION_HEAD",
    "WAITING_FOR_OPEN_COC",
    "PENDING_AP_SECTION_HEAD",
    "MERGED_INTO_OPEN_COC",
  ],
  closed: CM_BUCKET_STATUSES.closed,
};

export function bucketCountsFromTabCounts(
  tabCounts?: Record<string, number>,
  options?: { role?: "CASE_MANAGER" | "BA_SECTION_HEAD" }
): Record<CmListBucket, number> {
  const c = tabCounts ?? {};
  const sum = (...keys: string[]) => keys.reduce((n, k) => n + (c[k] ?? 0), 0);
  const isBaSh = options?.role === "BA_SECTION_HEAD";

  return {
    all: c.all ?? 0,
    drafts_returned: isBaSh
      ? sum("RETURNED_TO_CM")
      : sum("IN_PREPARATION", "RETURNED_TO_CM"),
    in_progress: sum(
      "PENDING_BA_SECTION_HEAD",
      "WAITING_FOR_OPEN_COC",
      "PENDING_AP_SECTION_HEAD",
      "MERGED_INTO_OPEN_COC"
    ),
    closed: sum("COC_CREATED", "REJECTED_BY_BA", "REJECTED_BY_AP"),
  };
}