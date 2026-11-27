import { isBlockingHold, evaluateOpenCocHold } from "./openCocWatcher.service.js";

const NON_BLOCKING_OPEN_COC_STATUSES = new Set([
  "UNDER_QC_APPROVAL",
  "UNDER_REVIEW",
  "WAITING_REVIEW",
  "ON_HOLD",
]);

export type OpenCocHouseholdLike = {
  openCocStatus?: string | null;
  openCocNumber?: string | null;
};

export async function isBlockingOpenCocForHousehold(householdId: string) {
  return evaluateOpenCocHold(householdId);
}

export function hasNonBlockingOpenCoc(household: OpenCocHouseholdLike): boolean {
  if (isBlockingHold(String(household.openCocStatus ?? ""))) return false;
  const openNumber = household.openCocNumber?.trim();
  if (openNumber) return true;
  if (
    household.openCocStatus &&
    household.openCocStatus !== "NONE" &&
    NON_BLOCKING_OPEN_COC_STATUSES.has(household.openCocStatus)
  ) {
    return true;
  }
  return false;
}