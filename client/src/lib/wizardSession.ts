import type { Step2FormState } from "@/types/wizardChange.types";
import { initialStep2FormState, normalizeStep2FormState } from "@/types/wizardChange.types";

const STORAGE_KEY = "rcoc:ba-new-wizard";

export type WizardSessionSnapshot = {
  step: number;
  search: string;
  householdSsp: string;
  step2Form: Step2FormState;
  justification: string;
  draftId: string | null;
};

function isStep2FormState(value: unknown): value is Step2FormState {
  if (!value || typeof value !== "object") return false;
  const v = value as Step2FormState;
  return (
    Array.isArray(v.changes) &&
    (v.activeChangeId === null || typeof v.activeChangeId === "string")
  );
}

export function readWizardSession(): WizardSessionSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WizardSessionSnapshot>;
    const step = typeof parsed.step === "number" ? parsed.step : 1;
    if (step < 1 || step > 3) return null;
    if (typeof parsed.householdSsp !== "string" || !parsed.householdSsp.trim()) {
      return null;
    }
    return {
      step,
      search: typeof parsed.search === "string" ? parsed.search : parsed.householdSsp,
      householdSsp: parsed.householdSsp.trim(),
      step2Form:
        parsed.step2Form && isStep2FormState(parsed.step2Form)
          ? normalizeStep2FormState(parsed.step2Form as Step2FormState)
          : initialStep2FormState(),
      justification: typeof parsed.justification === "string" ? parsed.justification : "",
      draftId: typeof parsed.draftId === "string" ? parsed.draftId : null,
    };
  } catch {
    return null;
  }
}

export function writeWizardSession(snapshot: WizardSessionSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore quota / private mode
  }
}

export function clearWizardSession(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}