/** Dropdown values for EMPOWERED change — labels via i18n `wizard.empowermentOptions.*` */

export const EMPOWERMENT_SECTORS = [
  "SELF_EMPLOYED",
  "PRIVATE_SECTOR",
  "GOVERNMENT_SECTOR",
  "SEMI_GOVERNMENT",
  "MILITARY",
  "POLICE",
] as const;

export const EMPOWERMENT_JOB_TYPES = [
  "FEDERAL_GOVERNMENT",
  "AD_POLICE_COMMAND",
  "NO_INCOME",
  "PRIVATE_OTHER_EMIRATE",
  "GOVERNMENT_AD",
  "PRIVATE_AD",
  "OTHER_SOURCES",
] as const;

export const EMPOWERMENT_HOUSING_TYPES = [
  "STAY_IN_FAMILY_HOME",
  "LEFT_FAMILY_HOME",
  "PLANS_LEAVE_FAMILY_HOME",
] as const;

export type EmpowermentSector = (typeof EMPOWERMENT_SECTORS)[number];
export type EmpowermentJobType = (typeof EMPOWERMENT_JOB_TYPES)[number];
export type EmpowermentHousingType = (typeof EMPOWERMENT_HOUSING_TYPES)[number];

export function empowermentOptionLabelMap(
  keys: readonly string[],
  translate: (fullKey: string) => string,
  group: "sector" | "jobType" | "housing"
): Record<string, string> {
  return Object.fromEntries(keys.map((k) => [k, translate(`${group}.${k}`)]));
}