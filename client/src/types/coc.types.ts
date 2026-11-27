import type { FamilyMember, OpenCocHoldStatus } from "@/types/household.types";
import type { RequestType, RcocStatus } from "@/types/rcoc.types";

export type OpenCocLinkedRequest = {
  _id: string;
  requestNumber: string;
  requestType: RequestType | string | null;
  status: RcocStatus | string;
  justification: string | null;
  approvedByAp: { name: string; at: string } | null;
  howLinked: "mergedDuringQc" | "sourceRequest" | string;
  infoChip: "newInformation" | "source" | string;
};

export type OpenCocDetail = {
  cocNumber: string;
  status: OpenCocHoldStatus;
  sspNumber: string;
  benefitId: string | null;
  monthlySupportAed: number | null;
  /** Demo / QC summary: ineligible amount shown on the strip */
  notEligibleAmountAed?: number | null;
  household: {
    _id: string;
    sspNumber: string;
    openCocStatus: OpenCocHoldStatus;
    openCocNumber?: string | null;
    benefitId?: string | null;
    monthlySupportAed?: number | null;
    members: FamilyMember[];
    applicationRejected: boolean;
  };
  applicantName: string;
  memberCount: number;
  reasons: Array<RequestType | string>;
  comments: string;
  submittedBy: string;
  submittedChannel: "caseManager" | "portalUser" | "system" | string;
  linkedRequests: OpenCocLinkedRequest[];
  process: {
    requestProcess: string;
    cocType: string;
    status: OpenCocHoldStatus;
    waitingQueue: string;
    waitingAssignee: string;
  };
  assignedSince?: string | null;
  channelLabel?: string;
  applicationProcess?: string;
  caseType?: string;
};