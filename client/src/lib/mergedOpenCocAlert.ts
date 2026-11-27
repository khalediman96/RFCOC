import type { HouseholdSearchResult } from "@/types/household.types";
import type { RcocRequest } from "@/types/rcoc.types";
import { isOpenCocNumber } from "@/lib/openCocLinks";

export type MergedOpenCocAlertData = {
  openCocNumber: string;
  /** Prefer CoC detail page via number; request id kept for legacy fallbacks. */
  openCocRequestId: string | null;
  openCocHrefNumber: string | null;
};

export function buildMergedOpenCocAlert(
  rcoc: RcocRequest,
  result: HouseholdSearchResult | null
): MergedOpenCocAlertData {
  const trailMeta = rcoc.approvalTrail
    ?.slice()
    .reverse()
    .find((e) => e.type === "MERGED_INTO_OPEN_COC")?.metadata as
    | { openCocNumber?: string }
    | undefined;

  const openCocNumber =
    result?.household.openCocNumber?.trim() ||
    trailMeta?.openCocNumber?.trim() ||
    result?.eligibility.openRcocRequestNumber?.trim() ||
    rcoc.requestNumber ||
    "—";

  const active = result?.eligibility.activeRcocRequests ?? [];
  const linked =
    active.find((r) => r.requestNumber === openCocNumber) ?? null;

  return {
    openCocNumber,
    openCocRequestId: linked?._id ?? null,
    openCocHrefNumber: isOpenCocNumber(openCocNumber) ? openCocNumber : null,
  };
}