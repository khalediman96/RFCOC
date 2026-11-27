import type { RcocRequest } from "@/types/rcoc.types";
import { statusChipClassFor } from "@/lib/statusChips";
import type { RcocStatus } from "@/types/rcoc.types";

export function rcocListStatusKey(item: RcocRequest): string {
  return item.status;
}

/** Full next-intl key for status chip label */
export function rcocListStatusLabelKey(item: RcocRequest): string {
  return `status.${item.status as RcocStatus}`;
}

export function rcocListStatusChipClass(item: RcocRequest): string {
  return statusChipClassFor(item.status);
}