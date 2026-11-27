import type { WizardChangeBlock } from "@/types/wizardChange.types";
import { isSalaryFilled } from "@/lib/salaryInput";
import { normalizeIsoDateValue } from "@/lib/formatters";

export function normalizeEid(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export function isReplaceHohChangeComplete(change: WizardChangeBlock): boolean {
  return Boolean(
    change.requestType === "REPLACE_HOH" &&
      change.hohReason &&
      change.newHoHEmiratesId &&
      change.changeJustification.trim().length > 0
  );
}

function isBeneficiaryJustificationComplete(change: WizardChangeBlock): boolean {
  return Boolean(change.beneficiaryEmiratesId && change.changeJustification.trim().length > 0);
}

export function isAdditionalIncomeChangeComplete(change: WizardChangeBlock): boolean {
  return change.requestType === "ADDITIONAL_INCOME" && isBeneficiaryJustificationComplete(change);
}

export function isIncorrectOrOtherChangeComplete(change: WizardChangeBlock): boolean {
  return (
    (change.requestType === "INCORRECT_DETAILS" || change.requestType === "OTHER") &&
    isBeneficiaryJustificationComplete(change)
  );
}

export function isEmpoweredChangeComplete(change: WizardChangeBlock): boolean {
  const workDate = normalizeIsoDateValue(change.empowermentWorkDate);
  return Boolean(
    change.requestType === "EMPOWERED" &&
      change.beneficiaryEmiratesId &&
      change.changeJustification.trim().length > 0 &&
      isSalaryFilled(change.empowermentMonthlySalary) &&
      /^\d{4}-\d{2}-\d{2}$/.test(workDate)
  );
}

export function isChangeComplete(change: WizardChangeBlock): boolean {
  if (!change.requestType) return false;
  if (change.requestType === "REPLACE_HOH") {
    return isReplaceHohChangeComplete(change);
  }
  if (change.requestType === "ADDITIONAL_INCOME") {
    return isAdditionalIncomeChangeComplete(change);
  }
  if (change.requestType === "EMPOWERED") {
    return isEmpoweredChangeComplete(change);
  }
  if (change.requestType === "INCORRECT_DETAILS" || change.requestType === "OTHER") {
    return isIncorrectOrOtherChangeComplete(change);
  }
  return false;
}

/** Same change type used on more than one block */
export function getDuplicateChangeType(changes: WizardChangeBlock[]): string | null {
  const seen = new Set<string>();
  for (const change of changes) {
    if (!change.requestType) continue;
    if (seen.has(change.requestType)) return change.requestType;
    seen.add(change.requestType);
  }
  return null;
}

export function isChangeDuplicateType(
  change: WizardChangeBlock,
  changes: WizardChangeBlock[]
): boolean {
  if (!change.requestType) return false;
  return changes.filter((c) => c.requestType === change.requestType).length > 1;
}

/** Same REPLACE_HOH + same new HoH EID across blocks → duplicate */
export function getDuplicateReplaceHohKey(changes: WizardChangeBlock[]): string | null {
  const seen = new Set<string>();
  for (const change of changes) {
    if (change.requestType !== "REPLACE_HOH") continue;
    const eid = normalizeEid(change.newHoHEmiratesId);
    if (!eid) continue;
    const key = `REPLACE_HOH:${eid}`;
    if (seen.has(key)) return key;
    seen.add(key);
  }
  return null;
}

export function isChangeDuplicateReplaceHoh(
  change: WizardChangeBlock,
  changes: WizardChangeBlock[]
): boolean {
  if (change.requestType !== "REPLACE_HOH") return false;
  const eid = normalizeEid(change.newHoHEmiratesId);
  if (!eid) return false;
  const count = changes.filter(
    (c) =>
      c.requestType === "REPLACE_HOH" && normalizeEid(c.newHoHEmiratesId) === eid
  ).length;
  return count > 1;
}

export function isChangeInValidationConflict(
  change: WizardChangeBlock,
  changes: WizardChangeBlock[]
): boolean {
  if (!change.requestType) return false;
  if (isChangeDuplicateType(change, changes)) return true;
  if (change.requestType === "REPLACE_HOH") {
    return isChangeDuplicateReplaceHoh(change, changes);
  }
  return false;
}