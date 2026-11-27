import mongoose, { Schema } from "mongoose";
import type { OpenCocHoldStatus } from "../types/domain.types.js";

const familyMemberSchema = new Schema(
  {
    emiratesId: { type: String, required: true },
    fullName: { type: String, required: true },
    relationship: { type: String, required: true },
    isHeadOfHousehold: { type: Boolean, default: false },
    isEligibleHoH: { type: Boolean, default: false },
    mobile: { type: String, default: undefined },
    age: { type: Number, default: undefined },
    gender: { type: String, enum: ["MALE", "FEMALE"], default: undefined },
  },
  { _id: false }
);

const householdSchema = new Schema(
  {
    sspNumber: { type: String, required: true, unique: true, index: true },
    applicationRejected: { type: Boolean, default: false },
    openCocStatus: {
      type: String,
      enum: [
        "NONE",
        "PENDING_HOME_VISIT",
        "PENDING_WEALTH_SCREENING",
        "RMI",
        "UNDER_QC_APPROVAL",
        "UNDER_REVIEW",
        "WAITING_REVIEW",
        "ON_HOLD",
      ],
      default: "NONE",
    },
    openCocNumber: { type: String, default: null },
    benefitId: { type: String, default: null },
    monthlySupportAed: { type: Number, default: null },
    members: [familyMemberSchema],
    hasOpenRcoc: { type: Boolean, default: false },
    openRcocId: { type: Schema.Types.ObjectId, ref: "RcocRequest", default: null },
  },
  { timestamps: true }
);

householdSchema.index({ "members.emiratesId": 1 });

export interface FamilyMember {
  emiratesId: string;
  fullName: string;
  relationship: string;
  isHeadOfHousehold: boolean;
  isEligibleHoH: boolean;
  mobile?: string;
  age?: number;
  gender?: "MALE" | "FEMALE";
}

export interface HouseholdDoc {
  sspNumber: string;
  applicationRejected: boolean;
  openCocStatus: OpenCocHoldStatus;
  openCocNumber?: string | null;
  benefitId?: string | null;
  monthlySupportAed?: number | null;
  members: FamilyMember[];
  hasOpenRcoc: boolean;
  openRcocId?: mongoose.Types.ObjectId | null;
}

export const Household = mongoose.model("Household", householdSchema);