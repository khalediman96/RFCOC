"use client";

import { useTranslations } from "next-intl";
import type { CmListBucket } from "@/lib/cmBuckets";
import { hubSubFiltersForRole, type CmSubFilterKey } from "@/lib/cmSubFilters";
import { cn } from "@/lib/utils";

export function CmSubSegmentTabs({
  bucket,
  value,
  onChange,
  audienceRole,
}: {
  bucket: CmListBucket;
  value: CmSubFilterKey;
  onChange: (v: CmSubFilterKey) => void;
  audienceRole?: string;
}) {
  const tCommon = useTranslations("common");
  const tStatus = useTranslations("status");
  const items = hubSubFiltersForRole(audienceRole)[bucket];
  if (!items.length) return null;

  return (
    <div
      className="figma-hub__segments figma-hub__segments--sub"
      role="tablist"
      aria-label="Sub filters"
    >
      {items.map((item) => {
        const label =
          item.key === "all" ? tCommon("all") : tStatus(item.key);
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={value === item.key}
            className={cn(
              "figma-hub__segment",
              value === item.key && "is-active"
            )}
            onClick={() => onChange(item.key)}
          >
            <span className="block truncate px-2 py-2">{label}</span>
          </button>
        );
      })}
    </div>
  );
}