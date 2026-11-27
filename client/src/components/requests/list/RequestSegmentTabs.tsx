"use client";

import { useTranslations } from "next-intl";
import type { RcocStatus } from "@/types/rcoc.types";
import { cn } from "@/lib/utils";

export function RequestSegmentTabs({
  tabs,
  value,
  onChange,
  counts,
}: {
  tabs: RcocStatus[];
  value: string;
  onChange: (v: string) => void;
  counts?: Record<string, number>;
}) {
  const t = useTranslations("status");
  const tCommon = useTranslations("common");

  const items: { key: string; label: string }[] = [
    { key: "all", label: `${tCommon("all")}${counts?.all != null ? ` (${counts.all})` : ""}` },
    ...tabs.map((tab) => ({
      key: tab,
      label: `${t(tab)}${counts?.[tab] != null ? ` (${counts[tab]})` : ""}`,
    })),
  ];

  return (
    <div className="figma-hub__segments mb-8" role="tablist">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={value === item.key}
          className={cn("figma-hub__segment", value === item.key && "is-active")}
          onClick={() => onChange(item.key)}
        >
          <span className="block truncate px-1 py-2">{item.label}</span>
        </button>
      ))}
    </div>
  );
}