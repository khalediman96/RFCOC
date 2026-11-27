import type { RcocStatus } from "@/types/rcoc.types";

export type OpenCocHoldStatus =
  | "NONE"
  | "PENDING_HOME_VISIT"
  | "PENDING_WEALTH_SCREENING"
  | "RMI"
  | "UNDER_QC_APPROVAL"
  | "UNDER_REVIEW"
  | "WAITING_REVIEW"
  | "ON_HOLD";

export interface FamilyMember {
  emiratesId: string;
  fullName: string;
  relationship: string;
  isHeadOfHousehold: boolean;
  isEligibleHoH: boolean;
  age?: number;
  gender?: "MALE" | "FEMALE";
}

export interface Household {
  _id: string;
  sspNumber: string;
  applicationRejected: boolean;
  openCocStatus: OpenCocHoldStatus;
  openCocNumber?: string;
  benefitId?: string;
  monthlySupportAed?: number;
  members: FamilyMember[];
  hasOpenRcoc?: boolean;
}

export type ActiveRcocSummary = {
  _id?: string;
  requestNumber: string;
  status: RcocStatus | string;
};

export interface HouseholdSearchResult {
  household: Household;
  eligibility: {
    applicationRejected: boolean;
    openCocHold: OpenCocHoldStatus | null;
    hasOpenRcoc: boolean;
    openRcocRequestNumber?: string;
    activeRcocRequests?: ActiveRcocSummary[];
  };
}