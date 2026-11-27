"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { truncateDisplayText } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export type WizardListSelectOption = {
  value: string;
  label: string;
};

export function WizardListSelect({
  value,
  onChange,
  options,
  placeholder,
  required,
}: {
  value: string;
  onChange: (value: string) => void;
  options: WizardListSelectOption[];
  placeholder: string;
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selected = options.find((o) => o.value === value);
  const displayLabel = selected ? truncateDisplayText(selected.label) : placeholder;
  const fullLabel = selected?.label;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className={cn("figma-wizard-list-select", open && "is-open")}
      ref={rootRef}
    >
      <button
        type="button"
        className="figma-wizard-list-select__trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-required={required}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          className={cn(
            "figma-wizard-list-select__trigger-label",
            !selected && "is-placeholder"
          )}
          title={fullLabel}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={cn("figma-wizard-list-select__chev", open && "is-open")}
          aria-hidden
        />
      </button>

      {open ? (
        <div className="figma-wizard-list-select__panel">
          <p className="figma-wizard-list-select__panel-title">{placeholder}</p>
          <ul className="figma-wizard-list-select__list" id={listboxId} role="listbox">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={cn(
                      "figma-wizard-list-select__option",
                      isSelected && "is-selected"
                    )}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    {opt.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}