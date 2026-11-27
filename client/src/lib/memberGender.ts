import type { FamilyMember } from "@/types/household.types";

const SPOUSE_RE = /\bspouse\b/i;
const FEMALE_REL =
  /\b(wife|daughter|mother|sister|aunt|grandmother|niece|female)\b/i;
const MALE_REL = /\b(son|husband|father|brother|uncle|grandfather|nephew|male)\b/i;

export type RelationshipLabels = {
  wife: string;
  husband: string;
};

export function memberGender(
  member: FamilyMember,
  allMembers?: FamilyMember[]
): "male" | "female" {
  if (member.gender === "FEMALE") return "female";
  if (member.gender === "MALE") return "male";

  const rel = member.relationship.trim();
  if (FEMALE_REL.test(rel)) return "female";
  if (MALE_REL.test(rel)) return "male";

  if (SPOUSE_RE.test(rel) && allMembers?.length) {
    const hoh =
      allMembers.find((m) => m.isHeadOfHousehold) ?? allMembers[0];
    if (hoh && hoh.emiratesId !== member.emiratesId) {
      return memberGender(hoh) === "male" ? "female" : "male";
    }
  }

  return "male";
}

/** Shows Wife/Husband instead of generic Spouse; drives consistent labels with avatars. */
export function memberRelationshipDisplay(
  member: FamilyMember,
  labels: RelationshipLabels,
  allMembers?: FamilyMember[]
): string {
  const rel = member.relationship.trim();
  if (SPOUSE_RE.test(rel)) {
    return memberGender(member, allMembers) === "female"
      ? labels.wife
      : labels.husband;
  }
  return rel;
}

export function memberAvatarSrc(
  member: FamilyMember | undefined,
  opts?: { unassigned?: boolean; allMembers?: FamilyMember[] }
): string {
  if (!member || opts?.unassigned) {
    return "/images/unknown.svg";
  }
  return memberGender(member, opts?.allMembers) === "female"
    ? "/images/Adult-Female-Emirati.svg"
    : "/images/Adult-Male-Emirati.svg";
}