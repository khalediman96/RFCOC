import type { AdvancedFiltersState } from "@/types/filter.types";
import type { CmListBucket } from "@/lib/cmBuckets";
import type { CmSubFilterKey } from "@/lib/cmSubFilters";

export function isAdvancedFiltersActive(filters: AdvancedFiltersState): boolean {
  return Object.values(filters).some((v) => Boolean(v && String(v).trim()));
}

export function isCaseManagerListFiltered(options: {
  cmBucket: CmListBucket;
  cmSubFilter: CmSubFilterKey;
  statusFilter: string;
  appliedQ: string;
  advApplied: AdvancedFiltersState;
}): boolean {
  const { cmBucket, cmSubFilter, statusFilter, appliedQ, advApplied } = options;
  return (
    cmBucket !== "all" ||
    cmSubFilter !== "all" ||
    statusFilter !== "all" ||
    Boolean(appliedQ.trim()) ||
    isAdvancedFiltersActive(advApplied)
  );
}

export function isBaListFiltered(status: string, appliedQ: string): boolean {
  return status !== "all" || Boolean(appliedQ.trim());
}

export function isApListFiltered(
  status: string,
  group: string,
  q: string
): boolean {
  return status !== "all" || group !== "all" || Boolean(q.trim());
}