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

export interface CreatedByPopulated {
  _id?: string;
  name?: string;
  role?: string;
  directSectionHeadId?: { name?: string } | string | null;
}

export interface ApprovalTrailEntry {
  type: string;
  at: string;
  actorName?: string;
  comment?: string;
  metadata?: Record<string, unknown>;
}

export interface RcocRequest {
  _id: string;
  requestNumber?: string;
  status: RcocStatus;
  requestType?: RequestType;
  sspNumber: string;
  householdId: string | { members?: { fullName: string; emiratesId: string; isHeadOfHousehold: boolean; mobile?: string }[] };
  familyMemberEids?: string[];
  createdByUserId: string | CreatedByPopulated;
  assignedBaSectionHeadId?: string | null | { name?: string };
  apHolderId?: string | null;
  hohReplacement?: Record<string, string>;
  beneficiaries?: { memberEmiratesId: string; memberName: string; changeNotes?: string }[];
  empowerment?: Record<string, string>;
  justification?: string;
  wizardStep?: number;
  wizardState?: {
    search?: string;
    step2Form?: unknown;
    justification?: string;
  } | null;
  attachments?: { originalName: string; path: string }[];
  approvalTrail: ApprovalTrailEntry[];
  linkedCocId?: string | null;
  updatedAt: string;
  createdAt: string;
}