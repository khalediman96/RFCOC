import { env } from "../config/env.js";
import { DEMO_FAMILY_MEMBERS } from "../data/demoFamilyMembers.js";
import { Household } from "../models/Household.model.js";

const SSP_PATTERN = /^SSP-[A-Za-z0-9-]+$/i;

/** Normalizes user input like `ssp-10123` → `SSP-10123`. */
export function normalizeSspLookup(q: string): string | null {
  const trimmed = q.trim();
  if (!SSP_PATTERN.test(trimmed)) return null;
  const suffix = trimmed.slice(4);
  return `SSP-${suffix.toUpperCase()}`;
}

export function isSspLookup(q: string): boolean {
  return SSP_PATTERN.test(q.trim());
}

/** In development, create a clean household for any new `SSP-*` number. */
export async function findOrCreateDevHouseholdBySsp(rawQuery: string) {
  const sspNumber = normalizeSspLookup(rawQuery);
  if (!sspNumber) return null;

  const existing = await Household.findOne({ sspNumber });
  if (existing) return existing;

  if (env.NODE_ENV !== "development") return null;

  const suffix = sspNumber.slice(4);
  const numeric = Number.parseInt(suffix.replace(/\D/g, ""), 10) || 1;

  return Household.create({
    sspNumber,
    members: DEMO_FAMILY_MEMBERS,
    openCocStatus: "NONE",
    applicationRejected: false,
    benefitId: String(10000 + (numeric % 90000)).padStart(5, "0"),
    monthlySupportAed: 3000,
  });
}