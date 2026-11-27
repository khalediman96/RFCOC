"use client";

import { useLayoutEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { finalizeSalaryDisplay, formatSalaryInputChange } from "@/lib/salaryInput";
import { cn } from "@/lib/utils";

export function SalaryAmountInput({
  value,
  onChange,
  placeholder,
  className,
  required,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
}) {
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el || pendingCaret.current === null) return;
    const pos = pendingCaret.current;
    pendingCaret.current = null;
    try {
      el.setSelectionRange(pos, pos);
    } catch {
      /* ignore if input not focusable */
    }
  }, [value]);

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="decimal"
      dir="ltr"
      lang="en"
      autoComplete="off"
      className={cn(className, "figma-wizard-field-sand--amount")}
      value={value}
      placeholder={placeholder}
      aria-required={required}
      onChange={(e) => {
        const caret = e.target.selectionStart ?? e.target.value.length;
        const { value: next, caret: nextCaret } = formatSalaryInputChange(e.target.value, caret);
        pendingCaret.current = nextCaret;
        onChange(next);
      }}
      onBlur={() => {
        const next = finalizeSalaryDisplay(value, locale);
        if (next !== value) onChange(next);
      }}
    />
  );
}