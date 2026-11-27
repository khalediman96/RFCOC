import type { HouseholdSearchResult } from "@/types/household.types";
import { isOpenCocNumber } from "@/lib/openCocLinks";

export type WaitingOpenCocAlertData = {
  statusLine: string;
  openCocNumber: string;
  openCocRequestId: string | null;
  openCocHrefNumber: string | null;
};

function formatBenefitSegment(benefitId?: string): string | null {
  const raw = benefitId?.trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw) && raw.length < 6) return raw.padStart(5, "0");
  return raw;
}

export function buildWaitingOpenCocAlert(
  result: HouseholdSearchResult,
  openCocHoldLabel: (key: string) => string
): WaitingOpenCocAlertData {
  const { household, eligibility } = result;
  const holdKey =
    eligibility.openCocHold ??
    (household.openCocStatus && household.openCocStatus !== "NONE"
      ? household.openCocStatus
      : "PENDING_HOME_VISIT");
  const holdLabel = openCocHoldLabel(holdKey);

  const benefit = formatBenefitSegment(household.benefitId);
  const statusParts = [holdLabel, household.sspNumber, benefit].filter(Boolean);
  const statusLine = statusParts.join(" · ");

  const openCocNumber =
    household.openCocNumber?.trim() ||
    eligibility.openRcocRequestNumber?.trim() ||
    "—";

  const active = eligibility.activeRcocRequests ?? [];
  const linked =
    active.find((r) => r.requestNumber === openCocNumber) ??
    active.find((r) => r.status === "WAITING_FOR_OPEN_COC") ??
    null;

  return {
    statusLine,
    openCocNumber,
    openCocRequestId: linked?._id ?? null,
    openCocHrefNumber: isOpenCocNumber(openCocNumber) ? openCocNumber : null,
  };
}