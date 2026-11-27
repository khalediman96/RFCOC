export type Sector = "BA" | "AP";

export type Role =
  | "CASE_MANAGER"
  | "BA_SECTION_HEAD"
  | "BA_DIRECTOR"
  | "AP_SECTION_HEAD"
  | "AP_SUPERVISOR"
  | "CASE_MANAGER_HEAD";

export type Permission =
  | "RCOC.Create"
  | "RCOC.Read"
  | "RCOC.Decide.BA"
  | "RCOC.Reassign"
  | "RCOC.Decide.AP"
  | "RCOC.ForceRelease.AP";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  CASE_MANAGER: ["RCOC.Create", "RCOC.Read"],
  BA_SECTION_HEAD: ["RCOC.Create", "RCOC.Read", "RCOC.Decide.BA"],
  BA_DIRECTOR: ["RCOC.Read", "RCOC.Reassign"],
  AP_SECTION_HEAD: ["RCOC.Read", "RCOC.Decide.AP"],
  AP_SUPERVISOR: ["RCOC.Read", "RCOC.Decide.AP", "RCOC.ForceRelease.AP"],
  CASE_MANAGER_HEAD: [],
};

export type RcocStatus =
  | "IN_PREPARATION"
  | "PENDING_BA_SECTION_HEAD"
  | "RETURNED_TO_CM"
  | "WAITING_FOR_OPEN_COC"
  | "PENDING_AP_SECTION_HEAD"
  | "MERGED_INTO_OPEN_COC"
  | "COC_CREATED"
  | "REJECTED_BY_BA"
  | "REJECTED_BY_AP";

export type RequestType =
  | "REPLACE_HOH"
  | "ADDITIONAL_INCOME"
  | "INCORRECT_DETAILS"
  | "OTHER"
  | "EMPOWERED";

export type OpenCocHoldStatus =
  | "NONE"
  | "PENDING_HOME_VISIT"
  | "PENDING_WEALTH_SCREENING"
  | "RMI"
  | "UNDER_QC_APPROVAL"
  | "UNDER_REVIEW"
  | "WAITING_REVIEW"
  | "ON_HOLD";

export type ApprovalEventType =
  | "CREATED"
  | "DRAFT_SAVED"
  | "SUBMITTED"
  | "BA_APPROVED"
  | "BA_RETURNED"
  | "BA_REJECTED"
  | "BA_REASSIGNED"
  | "FORWARDED_TO_AP"
  | "HELD_FOR_OPEN_COC"
  | "HOLD_RELEASED"
  | "AP_PICKED"
  | "AP_RELEASED"
  | "AP_FORCE_RELEASED"
  | "AP_APPROVED"
  | "AP_REJECTED"
  | "MERGED_INTO_OPEN_COC"
  | "COC_CREATED"
  | "DRAFT_CANCELLED"
  | "RESUBMITTED";

export interface AuthUserPayload {
  userId: string;
  personaId: string;
  name: string;
  email: string;
  sector: Sector;
  role: Role;
  permissions: Permission[];
  directSectionHeadId?: string | null;
}