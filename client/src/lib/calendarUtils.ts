/** Local calendar date as ISO yyyy-mm-dd (no timezone drift). */
export function toDateIsoLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
}

export function parseYearMonth(ym: string): Date | null {
  const m = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, 1, 12);
}

export function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export function buildMonthGrid(viewYear: number, viewMonth: number): (Date | null)[] {
  const startWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const totalDays = daysInMonth(viewYear, viewMonth);
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(new Date(viewYear, viewMonth, day, 12));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function isDateInRange(iso: string, from: string, to: string): boolean {
  if (!from || !to) return false;
  const a = from <= to ? from : to;
  const b = from <= to ? to : from;
  return iso >= a && iso <= b;
}

export function isRangeEnd(iso: string, from: string, to: string): boolean {
  if (!from || !to) return false;
  const a = from <= to ? from : to;
  const b = from <= to ? to : from;
  return iso === a || iso === b;
}