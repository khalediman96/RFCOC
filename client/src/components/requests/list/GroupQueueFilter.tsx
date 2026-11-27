"use client";

import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export function GroupQueueFilter({
  value,
  onChange,
}: {
  value: "all" | "unassigned" | "mine";
  onChange: (v: "all" | "unassigned" | "mine") => void;
}) {
  const t = useTranslations("ap");
  const options: { key: "all" | "unassigned" | "mine"; label: string }[] = [
    { key: "all", label: t("groupAll") },
    { key: "unassigned", label: t("groupUnassigned") },
    { key: "mine", label: t("groupMine") },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Button
          key={o.key}
          size="sm"
          variant={value === o.key ? "default" : "outline"}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}