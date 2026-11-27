import type { HohChangeReason } from "@/lib/hohChangeReasons";
import { normalizeIsoDateValue } from "@/lib/formatters";
import { isChangeComplete } from "@/lib/wizardChangeValidation";

function normalizeWorkDateStorage(value: string): string {
  const v = normalizeIsoDateValue(value);
  return /^\d{4}-\d{2}$/.test(v) ? `${v}-01` : v;
}

export type WizardAttachment = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
};

export type WizardChangeBlock = {
  id: string;
  requestType: string;
  hohReason: HohChangeReason | "";
  newHoHEmiratesId: string;
  /** Household member for ADDITIONAL_INCOME / EMPOWERED changes */
  beneficiaryEmiratesId: string;
  empowermentEmployer: string;
  empowermentSector: string;
  empowermentJobType: string;
  empowermentJobTitle: string;
  empowermentMonthlySalary: string;
  /** YYYY-MM-DD */
  empowermentWorkDate: string;
  empowermentHousingType: string;
  changeJustification: string;
  changeNotes: string;
  attachments: WizardAttachment[];
};

export type Step2FormState = {
  changes: WizardChangeBlock[];
  /** Change block open for editing; null when all saved (collapsed). */
  activeChangeId: string | null;
  /** Change blocks saved via Save (shown collapsed). */
  committedChangeIds: string[];
  uploadError: string | null;
};

export function createEmptyChange(
  overrides?: Partial<WizardChangeBlock>
): WizardChangeBlock {
  return {
    id: crypto.randomUUID(),
    requestType: "",
    hohReason: "",
    newHoHEmiratesId: "",
    beneficiaryEmiratesId: "",
    empowermentEmployer: "",
    empowermentSector: "",
    empowermentJobType: "",
    empowermentJobTitle: "",
    empowermentMonthlySalary: "",
    empowermentWorkDate: "",
    empowermentHousingType: "",
    changeJustification: "",
    changeNotes: "",
    attachments: [],
    ...overrides,
  };
}

export function isStep2FormState(value: unknown): value is Step2FormState {
  if (!value || typeof value !== "object") return false;
  const v = value as Step2FormState;
  return (
    Array.isArray(v.changes) &&
    (v.activeChangeId === null || typeof v.activeChangeId === "string")
  );
}

export function initialStep2FormState(): Step2FormState {
  const first = createEmptyChange();
  return {
    changes: [first],
    activeChangeId: first.id,
    committedChangeIds: [],
    uploadError: null,
  };
}

/** Backfill committed/active for drafts saved before accordion Save flow. */
export function normalizeStep2FormState(raw: Step2FormState): Step2FormState {
  const changes =
    (raw.changes ?? []).length > 0
      ? (raw.changes ?? []).map((c) => ({
          ...createEmptyChange(),
          ...c,
          beneficiaryEmiratesId: c.beneficiaryEmiratesId ?? "",
          empowermentWorkDate: normalizeWorkDateStorage(c.empowermentWorkDate ?? ""),
        }))
      : [createEmptyChange()];

  const committedFromRaw = Array.isArray(raw.committedChangeIds)
    ? raw.committedChangeIds.filter((id) => changes.some((c) => c.id === id))
    : changes.filter((c) => isChangeComplete(c)).map((c) => c.id);

  const changeIds = new Set(changes.map((c) => c.id));
  let activeChangeId =
    typeof raw.activeChangeId === "string" && changeIds.has(raw.activeChangeId)
      ? raw.activeChangeId
      : null;

  const everySaved =
    changes.length > 0 &&
    changes.every(
      (c) => committedFromRaw.includes(c.id) && isChangeComplete(c)
    );

  if (everySaved) {
    activeChangeId = null;
  } else if (!activeChangeId) {
    activeChangeId =
      changes.find((c) => !committedFromRaw.includes(c.id))?.id ??
      changes.find((c) => !isChangeComplete(c))?.id ??
      changes[0]?.id ??
      null;
  } else if (
    committedFromRaw.includes(activeChangeId) &&
    isChangeComplete(changes.find((c) => c.id === activeChangeId)!)
  ) {
    activeChangeId =
      changes.find((c) => !committedFromRaw.includes(c.id))?.id ??
      changes.find((c) => !isChangeComplete(c))?.id ??
      null;
  }

  return {
    changes,
    committedChangeIds: committedFromRaw,
    activeChangeId,
    uploadError: raw.uploadError ?? null,
  };
}