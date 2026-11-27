"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";

export function RequestTabs({
  tabs,
  value,
  onChange,
  counts,
}: {
  tabs: string[];
  value: string;
  onChange: (v: string) => void;
  counts?: Record<string, number>;
}) {
  const t = useTranslations("status");
  const tCommon = useTranslations("common");
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList>
        <TabsTrigger value="all">
          {tCommon("all")} ({counts?.all ?? 0})
        </TabsTrigger>
        {tabs.map((tab) => (
          <TabsTrigger key={tab} value={tab}>
            {t(tab)} ({counts?.[tab] ?? 0})
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}