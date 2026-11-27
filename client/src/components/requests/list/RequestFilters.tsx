"use client";

import { Input } from "@/components/ui/input";

export function RequestFilters({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />;
}