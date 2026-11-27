import type { CmListBucket } from "@/lib/cmBuckets";
import type { RcocStatus } from "@/types/rcoc.types";

export type CmSubFilterKey = "all" | RcocStatus;

export const CM_SUB_FILTERS: Record<
  CmListBucket,
  { key: CmSubFilterKey; status?: RcocStatus }[]
> = {
  all: [],
  drafts_returned: [
    { key: "all" },
    { key: "IN_PREPARATION", status: "IN_PREPARATION" },
    { key: "RETURNED_TO_CM", status: "RETURNED_TO_CM" },
  ],
  in_progress: [
    { key: "all" },
    { key: "PENDING_BA_SECTION_HEAD", status: "PENDING_BA_SECTION_HEAD" },
    { key: "WAITING_FOR_OPEN_COC", status: "WAITING_FOR_OPEN_COC" },
    { key: "PENDING_AP_SECTION_HEAD", status: "PENDING_AP_SECTION_HEAD" },
    { key: "MERGED_INTO_OPEN_COC", status: "MERGED_INTO_OPEN_COC" },
  ],
  closed: [
    { key: "all" },
    { key: "COC_CREATED", status: "COC_CREATED" },
    { key: "REJECTED_BY_BA", status: "REJECTED_BY_BA" },
    { key: "REJECTED_BY_AP", status: "REJECTED_BY_AP" },
  ],
};

/** BA Section Head: no CM drafts (IN_PREPARATION); no pending BA SH approval sub-tab. */
export const BA_SH_SUB_FILTERS: Record<
  CmListBucket,
  { key: CmSubFilterKey; status?: RcocStatus }[]
> = {
  all: [],
  drafts_returned: [
    { key: "all" },
    { key: "RETURNED_TO_CM", status: "RETURNED_TO_CM" },
  ],
  in_progress: [
    { key: "all" },
    { key: "WAITING_FOR_OPEN_COC", status: "WAITING_FOR_OPEN_COC" },
    { key: "PENDING_AP_SECTION_HEAD", status: "PENDING_AP_SECTION_HEAD" },
    { key: "MERGED_INTO_OPEN_COC", status: "MERGED_INTO_OPEN_COC" },
  ],
  closed: CM_SUB_FILTERS.closed,
};

export function hubSubFiltersForRole(role: string | undefined) {
  return role === "BA_SECTION_HEAD" ? BA_SH_SUB_FILTERS : CM_SUB_FILTERS;
}