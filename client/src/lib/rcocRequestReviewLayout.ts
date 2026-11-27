import type { RcocOutcomeViewKey } from "@/lib/rcocOutcomeView";

export type OutcomeAlertKind =
  | "pendingBaMatrix"
  | "returnedToCm"
  | "rejectedCoC"
  | "waitingOpenCoc"
  | "mergedOpenCoc"
  | "viewMessage"
  | null;

const PENDING_OUTCOME_VIEWS: RcocOutcomeViewKey[] = ["pendingBaSh", "cocUnderQc"];

export function isPendingOutcomeView(viewKey: RcocOutcomeViewKey): boolean {
  return PENDING_OUTCOME_VIEWS.includes(viewKey);
}

export function outcomeAlertKind(viewKey: RcocOutcomeViewKey | null): OutcomeAlertKind {
  if (!viewKey) return null;
  if (isPendingOutcomeView(viewKey)) return "pendingBaMatrix";
  if (viewKey === "returned") return "returnedToCm";
  if (viewKey === "rejected") return "rejectedCoC";
  if (viewKey === "waitingOpenCoc") return "waitingOpenCoc";
  if (viewKey === "mergedOpenCoc") return "mergedOpenCoc";
  return "viewMessage";
}

/** Status chip i18n key under `rcocOutcome.{viewKey}.statusChip` when defined. */
export function outcomeAlertBandModifier(viewKey: RcocOutcomeViewKey): string {
  switch (viewKey) {
    case "pendingBaSh":
      return "figma-hub__outcome-alert-band--pending";
    case "returned":
      return "figma-hub__outcome-alert-band--returned";
    case "rejected":
      return "figma-hub__outcome-alert-band--rejected";
    case "cocUnderQc":
    case "waitingOpenCoc":
      return viewKey === "cocUnderQc"
        ? "figma-hub__outcome-alert-band--pending"
        : "figma-hub__outcome-alert-band--waiting-open-coc";
    case "mergedOpenCoc":
      return "figma-hub__outcome-alert-band--merged-open-coc";
    case "cocCreated":
      return "figma-hub__outcome-alert-band--success";
    default:
      return "";
  }
}

export function outcomeStatusChipKey(viewKey: RcocOutcomeViewKey): string | null {
  const withChip: RcocOutcomeViewKey[] = [
    "pendingBaSh",
    "returned",
    "rejected",
    "waitingOpenCoc",
    "mergedOpenCoc",
    "cocUnderQc",
    "cocCreated",
  ];
  return withChip.includes(viewKey) ? `${viewKey}.statusChip` : null;
}