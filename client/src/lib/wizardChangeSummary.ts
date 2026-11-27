import type { HouseholdSearchResult } from "@/types/household.types";
import type { WizardChangeBlock } from "@/types/wizardChange.types";
import { memberRelationshipDisplay, type RelationshipLabels } from "@/lib/memberGender";
import { normalizeEid } from "@/lib/wizardChangeValidation";

export function getWizardChangeCollapsedSummary(
  change: WizardChangeBlock,
  allMembers: HouseholdSearchResult["household"]["members"],
  relLabels: RelationshipLabels,
  tType: (key: string) => string
): string {
  const memberId =
    change.requestType === "REPLACE_HOH"
      ? change.newHoHEmiratesId
      : change.requestType === "ADDITIONAL_INCOME" ||
          change.requestType === "EMPOWERED" ||
          change.requestType === "INCORRECT_DETAILS" ||
          change.requestType === "OTHER"
        ? change.beneficiaryEmiratesId
        : "";
  const member = memberId
    ? allMembers.find((m) => normalizeEid(m.emiratesId) === normalizeEid(memberId))
    : undefined;
  if (
    member &&
    (change.requestType === "REPLACE_HOH" ||
      change.requestType === "ADDITIONAL_INCOME" ||
      change.requestType === "EMPOWERED" ||
      change.requestType === "INCORRECT_DETAILS" ||
      change.requestType === "OTHER")
  ) {
    return `${member.fullName} - ${memberRelationshipDisplay(member, relLabels, allMembers)}`;
  }
  return change.requestType ? tType(change.requestType) : tType("REPLACE_HOH");
}