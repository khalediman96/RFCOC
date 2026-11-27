"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export type ApQueueGroup = "all" | "unassigned" | "mine";

const GROUP_KEYS: ApQueueGroup[] = ["all", "unassigned", "mine"];

export function ApQueueSegmentTabs({
  value,
  onChange,
  counts,
}: {
  value: ApQueueGroup;
  onChange: (v: ApQueueGroup) => void;
  counts?: Partial<Record<ApQueueGroup, number>>;
}) {
  const t = useTranslations("ap.groups");

  return (
    <div className="figma-hub__segments mb-8" role="tablist">
      {GROUP_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          className={cn("figma-hub__segment", value === key && "is-active")}
          onClick={() => onChange(key)}
        >
          <span className="block truncate px-2 py-2">
            {t(key)}
            {counts?.[key] != null ? ` (${counts[key]})` : ""}
          </span>
        </button>
      ))}
    </div>
  );
}