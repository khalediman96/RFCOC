import mongoose, { Schema } from "mongoose";
import type {
  ApprovalEventType,
  OpenCocHoldStatus,
  RequestType,
  RcocStatus,
} from "../types/domain.types.js";

const attachmentSchema = new Schema(
  {
    filename: String,
    originalName: String,
    mimeType: String,
    size: Number,
    path: String,
  },
  { _id: false }
);

const beneficiaryBlockSchema = new Schema(
  {
    memberEmiratesId: String,
    memberName: String,
    changeNotes: { type: String, maxlength: 500 },
  },
  { _id: false }
);

const empowermentSchema = new Schema(
  {
    memberEmiratesId: String,
    memberName: String,
    empowermentType: String,
    empoweringEntity: String,
    programName: String,
    referenceNumber: String,
    startDate: String,
    endDate: String,
    notes: String,
    letterFile: attachmentSchema,
  },
  { _id: false }
);

const hohReplacementSchema = new Schema(
  {
    currentHoHEmiratesId: String,
    currentHoHName: String,
    reason: String,
    newHoHEmiratesId: String,
    newHoHName: String,
  },
  { _id: false }
);

const trailEntrySchema = new Schema(
  {
    type: { type: String, required: true },
    at: { type: Date, default: Date.now },
    actorUserId: { type: Schema.Types.ObjectId, ref: "User" },
    actorName: String,
    comment: String,
    metadata: Schema.Types.Mixed,
  },
  { _id: false }
);

const rcocRequestSchema = new Schema(
  {
    requestNumber: { type: String, unique: true, sparse: true, index: true },
    status: {
      type: String,
      enum: [
        "IN_PREPARATION",
        "PENDING_BA_SECTION_HEAD",
        "RETURNED_TO_CM",
        "WAITING_FOR_OPEN_COC",
        "PENDING_AP_SECTION_HEAD",
        "MERGED_INTO_OPEN_COC",
        "COC_CREATED",
        "REJECTED_BY_BA",
        "REJECTED_BY_AP",
      ],
      default: "IN_PREPARATION",
      index: true,
    },
    requestType: {
      type: String,
      enum: [
        "REPLACE_HOH",
        "ADDITIONAL_INCOME",
        "INCORRECT_DETAILS",
        "OTHER",
        "EMPOWERED",
      ],
    },
    householdId: { type: Schema.Types.ObjectId, ref: "Household", required: true },
    sspNumber: { type: String, required: true, index: true },
    familyMemberEids: [{ type: String, index: true }],
    createdByUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assignedBaSectionHeadId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    apHolderId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    hohReplacement: hohReplacementSchema,
    beneficiaries: [beneficiaryBlockSchema],
    empowerment: empowermentSchema,
    justification: { type: String, default: "" },
    wizardStep: { type: Number, min: 1, max: 3, default: 1 },
    wizardState: { type: Schema.Types.Mixed, default: null },
    attachments: [attachmentSchema],
    approvalTrail: [trailEntrySchema],
    linkedCocId: { type: Schema.Types.ObjectId, ref: "CoC", default: null },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

rcocRequestSchema.index({ updatedAt: -1 });

export interface TrailEntry {
  type: ApprovalEventType;
  at: Date;
  actorUserId?: mongoose.Types.ObjectId;
  actorName?: string;
  comment?: string;
  metadata?: Record<string, unknown>;
}

export interface RcocRequestDoc {
  requestNumber?: string;
  status: RcocStatus;
  requestType?: RequestType;
  householdId: mongoose.Types.ObjectId;
  sspNumber: string;
  familyMemberEids: string[];
  createdByUserId: mongoose.Types.ObjectId;
  assignedBaSectionHeadId?: mongoose.Types.ObjectId | null;
  apHolderId?: mongoose.Types.ObjectId | null;
  justification?: string;
  wizardStep?: number;
  wizardState?: Record<string, unknown> | null;
  approvalTrail: TrailEntry[];
  linkedCocId?: mongoose.Types.ObjectId | null;
}

export type BlockingHold =
  | "PENDING_HOME_VISIT"
  | "PENDING_WEALTH_SCREENING"
  | "RMI";

export const HOLD_STATUSES: BlockingHold[] = [
  "PENDING_HOME_VISIT",
  "PENDING_WEALTH_SCREENING",
  "RMI",
];

export const RcocRequest = mongoose.model("RcocRequest", rcocRequestSchema);