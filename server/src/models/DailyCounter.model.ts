import mongoose, { Schema } from "mongoose";

const dailyCounterSchema = new Schema(
  {
    counterKey: { type: String, required: true, unique: true },
    seq: { type: Number, default: 0 },
  },
  { versionKey: false }
);

export const DailyCounter = mongoose.model("DailyCounter", dailyCounterSchema);