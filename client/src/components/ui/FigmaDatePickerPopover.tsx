"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { formatDateShort, formatMonthYear } from "@/lib/formatters";
import { FigmaCalendar } from "@/components/ui/FigmaCalendar";
import { DatePickerPopoverPortal } from "@/components/ui/DatePickerPopoverPortal";
import { cn } from "@/lib/utils";

export function FigmaDatePickerField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  mode = "date",
  className,
  triggerClassName,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  ariaLabel: string;
  mode?: "date" | "month";
  className?: string;
  triggerClassName?: string;
}) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [primaryDayIso, setPrimaryDayIso] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  const display = value
    ? mode === "month"
      ? formatMonthYear(value, locale)
      : formatDateShort(value, locale)
    : "";

  useEffect(() => {
    if (mode !== "month" || !value) return;
    const monthPrefix = value.slice(0, 7);
    if (primaryDayIso.startsWith(monthPrefix)) return;
    setPrimaryDayIso(value.length === 7 ? `${value}-01` : value);
  }, [mode, value, primaryDayIso]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const pop = document.getElementById(popoverId);
      if (pop?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open, popoverId]);

  return (
    <div className={cn("figma-date-picker-anchor", className)} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={cn(
          "figma-wizard-field-sand figma-wizard-field-sand--input figma-date-picker-trigger",
          open && "figma-date-picker-trigger--open",
          triggerClassName
        )}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className={
            display ? "figma-date-picker-trigger__value" : "figma-date-picker-trigger__placeholder"
          }
        >
          {display || placeholder}
        </span>
        <Image
          src="/calendar.svg"
          alt=""
          width={24}
          height={24}
          className="figma-date-picker-trigger__icon"
          unoptimized
        />
      </button>
      <DatePickerPopoverPortal
        open={open}
        anchorRef={triggerRef}
        id={popoverId}
        className="figma-date-picker-popover"
      >
        <FigmaCalendar
          mode={mode}
          selection={mode === "date" ? value : value.slice(0, 7)}
          primaryDayIso={mode === "month" ? primaryDayIso : value}
          onPick={(iso) => {
            if (mode === "month") {
              setPrimaryDayIso(iso);
              onChange(iso.slice(0, 7));
            } else {
              onChange(iso);
            }
            setOpen(false);
          }}
        />
      </DatePickerPopoverPortal>
    </div>
  );
}

export function FigmaDateRangePickerField({
  dueFrom,
  dueTo,
  onChangeFrom,
  onChangeTo,
  fromLabel,
  toLabel,
  placeholder,
  dueDateLabel,
  className,
}: {
  dueFrom: string;
  dueTo: string;
  onChangeFrom: (v: string) => void;
  onChangeTo: (v: string) => void;
  fromLabel: string;
  toLabel: string;
  placeholder: string;
  dueDateLabel: string;
  className?: string;
}) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [rangePhase, setRangePhase] = useState<"from" | "to">("from");
  const [rangeHoverIso, setRangeHoverIso] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  const fromDisplay = dueFrom ? formatDateShort(dueFrom, locale) : "";
  const toDisplay = dueTo ? formatDateShort(dueTo, locale) : "";

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const pop = document.getElementById(popoverId);
      if (pop?.contains(target)) return;
      setOpen(false);
      setRangeHoverIso(null);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open, popoverId]);

  function pickRangeDay(iso: string) {
    if (rangePhase === "from" || !dueFrom) {
      onChangeFrom(iso);
      if (dueTo && iso > dueTo) onChangeTo("");
      setRangePhase("to");
      return;
    }
    if (iso < dueFrom) {
      onChangeTo(dueFrom);
      onChangeFrom(iso);
    } else {
      onChangeTo(iso);
    }
    setOpen(false);
    setRangePhase("from");
    setRangeHoverIso(null);
  }

  return (
    <div className={cn("hub-sidesheet__field figma-date-range-anchor", className)} ref={rootRef}>
      <span className="figma-hub__field-label">{dueDateLabel}</span>
      <div
        ref={triggerRef}
        className={cn("hub-due-range__box", open && "hub-due-range__box--open")}
      >
        <button
          type="button"
          className="hub-due-range__part hub-due-range__part--btn"
          onClick={() => {
            setRangePhase("from");
            setOpen(true);
          }}
          aria-expanded={open && rangePhase === "from"}
        >
          <span className="hub-due-range__kicker">{fromLabel}</span>
          <span
            className={
              fromDisplay ? "hub-due-range__display" : "hub-due-range__placeholder"
            }
          >
            {fromDisplay || placeholder}
          </span>
        </button>
        <span className="hub-due-range__divider" aria-hidden />
        <button
          type="button"
          className="hub-due-range__part hub-due-range__part--btn"
          onClick={() => {
            setRangePhase("to");
            setOpen(true);
          }}
          aria-expanded={open && rangePhase === "to"}
        >
          <span className="hub-due-range__kicker">{toLabel}</span>
          <span
            className={
              toDisplay ? "hub-due-range__display" : "hub-due-range__placeholder"
            }
          >
            {toDisplay || placeholder}
          </span>
        </button>
        <button
          type="button"
          className="hub-due-range__icon-btn"
          aria-label={dueDateLabel}
          aria-expanded={open}
          aria-controls={open ? popoverId : undefined}
          onClick={() => setOpen((v) => !v)}
        >
          <Image src="/calendar.svg" alt="" width={22} height={22} unoptimized />
        </button>
      </div>
      <DatePickerPopoverPortal
        open={open}
        anchorRef={triggerRef}
        id={popoverId}
        className="figma-date-picker-popover figma-date-picker-popover--range"
      >
        <p className="figma-date-picker-popover__hint">
          {rangePhase === "from" ? fromLabel : toLabel}
        </p>
        <FigmaCalendar
          mode="date"
          rangeFrom={dueFrom}
          rangeTo={dueTo}
          rangePreviewTo={
            rangePhase === "to" && dueFrom && !dueTo && rangeHoverIso ? rangeHoverIso : undefined
          }
          onDayHover={setRangeHoverIso}
          selection={rangePhase === "from" ? dueFrom : dueTo}
          onPick={pickRangeDay}
        />
      </DatePickerPopoverPortal>
    </div>
  );
}
