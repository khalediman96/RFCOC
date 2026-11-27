import type { RcocStatus } from "@/types/rcoc.types";
import { FIGMA_STATUS_CHIP_CLASS } from "@/lib/statusChips";

/** Tailwind Badge: same Figma chip variants as list cards (add `figma-status-chip` on Badge). */
export const STATUS_COLORS: Record<RcocStatus, string> = FIGMA_STATUS_CHIP_CLASS;

export const BA_TABS: RcocStatus[] = [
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

export const AP_TABS: RcocStatus[] = [
  "PENDING_AP_SECTION_HEAD",
  "MERGED_INTO_OPEN_COC",
  "COC_CREATED",
  "REJECTED_BY_AP",
];

/** Order matches Figma request-type dropdown */
export const REQUEST_TYPES = [
  "REPLACE_HOH",
  "ADDITIONAL_INCOME",
  "EMPOWERED",
  "INCORRECT_DETAILS",
  "OTHER",
] as const;