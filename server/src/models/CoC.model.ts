import mongoose, { Schema } from "mongoose";

const cocSchema = new Schema(
  {
    cocNumber: { type: String, required: true, unique: true, index: true },
    sspNumber: { type: String, required: true, index: true },
    benefitId: { type: String, required: true },
    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
    submittedBy: { type: String, default: "System" },
    linkedRcocId: { type: Schema.Types.ObjectId, ref: "RcocRequest", default: null },
  },
  { timestamps: true }
);

export const CoC = mongoose.model("CoC", cocSchema);