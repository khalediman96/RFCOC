import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { Permission, Role, Sector } from "../types/domain.types.js";

const userSchema = new Schema(
  {
    personaId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    sector: { type: String, enum: ["BA", "AP"], required: true },
    role: {
      type: String,
      enum: [
        "CASE_MANAGER",
        "BA_SECTION_HEAD",
        "BA_DIRECTOR",
        "AP_SECTION_HEAD",
        "AP_SUPERVISOR",
        "CASE_MANAGER_HEAD",
      ],
      required: true,
    },
    permissions: [{ type: String }],
    directSectionHeadId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    gatewayLabel: { type: String, required: true },
    gatewayDescription: { type: String, default: "" },
    isGatewayDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
  sector: Sector;
  role: Role;
  permissions: Permission[];
};

export const User = mongoose.model("User", userSchema);