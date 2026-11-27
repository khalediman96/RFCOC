"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { HubSubnavTabs } from "@/components/requests/list/HubSubnavTabs";

export type BaShListSegment = "my" | "team" | "other";

const SEGMENTS: BaShListSegment[] = ["my", "team", "other"];

export function BaShSegmentTabs({
  value,
  onChange,
}: {
  value: BaShListSegment;
  onChange: (v: BaShListSegment) => void;
}) {
  const t = useTranslations("ba.baSh.segments");

  const items = useMemo(
    () => SEGMENTS.map((key) => ({ key, label: t(key) })),
    [t]
  );

  return (
    <HubSubnavTabs
      items={items}
      value={value}
      onChange={onChange}
      ariaLabel="Request ownership"
    />
  );
}