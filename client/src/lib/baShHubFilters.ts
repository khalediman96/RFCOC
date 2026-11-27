import type { RcocStatus } from "@/types/rcoc.types";
import { BA_TABS } from "@/lib/constants";

/** Statuses shown in BA Section Head hub dropdowns (no CM drafts, no pending-on-self). */
export const BA_SH_HUB_STATUSES: RcocStatus[] = BA_TABS.filter(
  (s) => s !== "IN_PREPARATION" && s !== "PENDING_BA_SECTION_HEAD"
);