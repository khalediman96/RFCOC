"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type HubSidesheetDropdownOption = {
  value: string;
  label: string;
};

export function HubSidesheetDropdown({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: HubSidesheetDropdownOption[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected =
    options.find((o) => o.value === value) ?? options[0] ?? { value: "", label: "" };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className={cn("hub-sidesheet__field hub-sidesheet-dropdown", open && "is-open")}
      ref={rootRef}
    >
      <span className="figma-hub__field-label" id={`${listId}-label`}>
        {label}
      </span>
      <div className="hub-sidesheet-dropdown__control">
        <button
          type="button"
          className={cn(
            "hub-sidesheet-dropdown__trigger figma-hub__field-input",
            open && "hub-sidesheet-dropdown__trigger--open"
          )}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${listId}-label`}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span className="hub-sidesheet-dropdown__value">{selected.label}</span>
          <ChevronDown
            className={cn(
              "hub-sidesheet-dropdown__chevron size-5 shrink-0",
              open && "hub-sidesheet-dropdown__chevron--open"
            )}
            aria-hidden
          />
        </button>
        {open ? (
          <ul
            className="hub-sidesheet-dropdown__panel"
            role="listbox"
            aria-labelledby={`${listId}-label`}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value || "any"} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={cn(
                      "hub-sidesheet-dropdown__item",
                      isSelected && "is-selected"
                    )}
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}