"use client";

import { cn } from "@/lib/utils";

/** Renders `formatDirham()` output with the Dirham currency font (U+20C3). */
export function DirhamAmount({
  value,
  className,
  as: Tag = "span",
}: {
  value: string;
  className?: string;
  as?: "span" | "p" | "div" | "strong";
}) {
  return <Tag className={cn("dirham-amount", className)}>{value}</Tag>;
}