"use client";

import { useTranslations } from "next-intl";
import type { CmListBucket } from "@/lib/cmBuckets";
import { CM_BUCKET_KEYS } from "@/lib/cmBuckets";
import { cn } from "@/lib/utils";

export function CmSegmentTabs({
  value,
  onChange,
  counts,
}: {
  value: CmListBucket;
  onChange: (v: CmListBucket) => void;
  counts?: Record<CmListBucket, number>;
}) {
  const t = useTranslations("ba.cm.buckets");

  return (
    <div className="figma-hub__segments mb-8" role="tablist">
      {CM_BUCKET_KEYS.map((key) => (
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