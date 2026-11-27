import type { RcocStatus } from "@/types/rcoc.types";

/**
 * Figma status chip variants (see styles.md + CM list screenshot).
 * Use with `.figma-status-chip` base class.
 */
export const FIGMA_STATUS_CHIP_CLASS: Record<RcocStatus, string> = {
  IN_PREPARATION: "figma-status-chip--draft",
  PENDING_BA_SECTION_HEAD: "figma-status-chip--pending",
  PENDING_AP_SECTION_HEAD: "figma-status-chip--pending",
  WAITING_FOR_OPEN_COC: "figma-status-chip--awaiting",
  MERGED_INTO_OPEN_COC: "figma-status-chip--merged-open-coc",
  RETURNED_TO_CM: "figma-status-chip--returned",
  COC_CREATED: "figma-status-chip--eligible",
  REJECTED_BY_BA: "figma-status-chip--rejected",
  REJECTED_BY_AP: "figma-status-chip--rejected",
};

export function statusChipClassFor(status: string): string {
  return FIGMA_STATUS_CHIP_CLASS[status as RcocStatus] ?? "figma-status-chip--draft";
}