import { DailyCounter } from "../models/DailyCounter.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";

function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** After seed or manual imports, align the daily counter with existing request numbers. */
export async function syncRcocCounterForToday(): Promise<void> {
  const dateKey = todayKey();
  const regex = new RegExp(`^RCOC-${dateKey}-(\\d{3})$`);
  const rows = await RcocRequest.find({
    requestNumber: { $regex: `^RCOC-${dateKey}-` },
  }).select("requestNumber");
  let max = 0;
  for (const row of rows) {
    const m = row.requestNumber?.match(regex);
    if (m) max = Math.max(max, Number.parseInt(m[1]!, 10));
  }
  const counterKey = `RCOC-${dateKey}`;
  const existing = await DailyCounter.findOne({ counterKey }).lean();
  const seq = Math.max(existing?.seq ?? 0, max);
  await DailyCounter.findOneAndUpdate(
    { counterKey },
    { $set: { seq } },
    { upsert: true }
  );
}

export async function nextSequence(prefix: "RCOC" | "COC"): Promise<string> {
  const counterKey = `${prefix}-${todayKey()}`;
  const dateKey = todayKey();

  for (let attempt = 0; attempt < 25; attempt++) {
    const counter = await DailyCounter.findOneAndUpdate(
      { counterKey },
      { $inc: { seq: 1 } },
      { upsert: true, new: true }
    );
    const candidate = `${prefix}-${dateKey}-${String(counter.seq).padStart(3, "0")}`;

    if (prefix === "RCOC") {
      const exists = await RcocRequest.exists({ requestNumber: candidate });
      if (exists) continue;
    }

    return candidate;
  }

  throw new Error(`Unable to allocate unique ${prefix} number for ${dateKey}`);
}