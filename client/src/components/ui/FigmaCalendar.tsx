"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import {
  buildMonthGrid,
  isDateInRange,
  isRangeEnd,
  parseIsoDate,
  parseYearMonth,
  toDateIsoLocal,
} from "@/lib/calendarUtils";
import { cn } from "@/lib/utils";

export function FigmaCalendar({
  mode = "date",
  selection,
  primaryDayIso,
  rangeFrom,
  rangeTo,
  rangePreviewTo,
  onDayHover,
  onPick,
  className,
}: {
  /** `date` = day pick; `month` = stores yyyy-mm on any day in that month */
  mode?: "date" | "month";
  /** Single mode: selected iso date (yyyy-mm-dd) or yyyy-mm when mode=month */
  selection?: string;
  /** Day cell shown with primary fill (required for month mode after pick). */
  primaryDayIso?: string;
  rangeFrom?: string;
  rangeTo?: string;
  /** Hover preview end while choosing range "to". */
  rangePreviewTo?: string;
  onDayHover?: (iso: string | null) => void;
  onPick: (iso: string) => void;
  className?: string;
}) {
  const locale = useLocale();
  const initial = useMemo(() => {
    const fromSel =
      mode === "month" && selection
        ? parseYearMonth(selection)
        : selection
          ? parseIsoDate(selection)
          : null;
    const fromRange = rangeFrom ? parseIsoDate(rangeFrom) : null;
    const seed = fromSel ?? fromRange ?? new Date();
    return { year: seed.getFullYear(), month: seed.getMonth() };
  }, [mode, rangeFrom, selection]);

  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);

  const weekdayLabels = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : "en-GB", {
      weekday: "short",
    });
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 7 + i)));
  }, [locale]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-AE" : "en-GB", {
      month: "long",
      year: "numeric",
    }).format(new Date(viewYear, viewMonth, 1));
  }, [locale, viewYear, viewMonth]);

  const grid = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const rangeEnd = rangeTo || rangePreviewTo || "";
  const hasRange = Boolean(rangeFrom && rangeEnd && rangeFrom !== rangeEnd);
  const hasRangeSingleDay = Boolean(rangeFrom && rangeEnd && rangeFrom === rangeEnd);

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }

  function emitPick(date: Date) {
    onPick(toDateIsoLocal(date));
  }

  function isPrimaryDay(iso: string): boolean {
    if (primaryDayIso && iso === primaryDayIso) return true;
    if ((hasRange || hasRangeSingleDay) && rangeFrom && rangeEnd && isRangeEnd(iso, rangeFrom, rangeEnd))
      return true;
    if (rangeFrom && !rangeEnd && iso === rangeFrom) return true;
    if (mode === "date" && selection === iso) return true;
    if (mode === "month" && !primaryDayIso && selection) {
      const anchor = selection.length === 7 ? `${selection}-01` : selection;
      return iso === anchor;
    }
    return false;
  }

  function dayInRange(iso: string): boolean {
    if (!hasRange || !rangeFrom || !rangeEnd) return false;
    return isDateInRange(iso, rangeFrom, rangeEnd) && !isPrimaryDay(iso);
  }

  return (
    <div className={cn("figma-date-picker", className)}>
      <MonthHeader
        monthLabel={monthLabel}
        onPrev={() => shiftMonth(-1)}
        onNext={() => shiftMonth(1)}
      />
      <div className="figma-date-picker__weekdays" role="row">
        {weekdayLabels.map((label) => (
          <span key={label} className="figma-date-picker__weekday" role="columnheader">
            {label}
          </span>
        ))}
      </div>
      <div className="figma-date-picker__grid" role="grid">
        {grid.map((date, index) => {
          if (!date) {
            return (
              <span key={`e-${index}`} className="figma-date-picker__cell figma-date-picker__cell--empty" />
            );
          }
          const iso = toDateIsoLocal(date);
          const primary = isPrimaryDay(iso);
          const inRange = dayInRange(iso);

          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              aria-pressed={primary}
              className={cn(
                "figma-date-picker__day",
                primary && "figma-date-picker__day--selected",
                !primary && inRange && "figma-date-picker__day--in-range",
                !primary && !inRange && "figma-date-picker__day--default"
              )}
              onMouseEnter={() => onDayHover?.(iso)}
              onMouseLeave={() => onDayHover?.(null)}
              onClick={() => emitPick(date)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MonthHeader({
  monthLabel,
  onPrev,
  onNext,
}: {
  monthLabel: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="figma-date-picker__head">
      <button type="button" className="figma-date-picker__nav" onClick={onPrev} aria-label="Previous month">
        <ChevronLeft size={18} aria-hidden />
      </button>
      <span className="figma-date-picker__month">{monthLabel}</span>
      <button type="button" className="figma-date-picker__nav" onClick={onNext} aria-label="Next month">
        <ChevronRight size={18} aria-hidden />
      </button>
    </div>
  );
}