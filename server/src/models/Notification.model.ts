import mongoose, { Schema } from "mongoose";

const notificationSchema = new Schema(
  {
    code: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    recipientEmail: { type: String },
    ccEmailOnly: { type: Boolean, default: false },
    title: { type: String, required: true },
    body: { type: String, required: true },
    rcocRequestId: { type: Schema.Types.ObjectId, ref: "RcocRequest" },
    readAt: { type: Date, default: null },
    emailLogged: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", notificationSchema);