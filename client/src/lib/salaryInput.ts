/** Parses display salary (with commas) to number. */
export function parseSalaryAmount(display: string): number | null {
  const cleaned = display.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** While typing: group thousands with commas; optional fraction up to 2 digits. No forced `.00`. */
export function formatSalaryLive(raw: string): string {
  let s = raw.replace(/,/g, "");
  if (!s) return "";
  s = s.replace(/[^\d.]/g, "");
  const dot = s.indexOf(".");
  if (dot >= 0) {
    s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "").slice(0, 2);
  }
  const [intPart, decPart] = s.split(".");
  const intFormatted =
    intPart === "" ? "" : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (decPart !== undefined) {
    return intPart === "" ? `.${decPart}` : `${intFormatted}.${decPart}`;
  }
  return intFormatted;
}

/** Latin digits + commas in the input (same in EN/AR pages). */
export function finalizeSalaryDisplay(raw: string, _locale?: string): string {
  const n = parseSalaryAmount(raw);
  if (n === null) return "";
  return new Intl.NumberFormat("en-AE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function isSalaryFilled(display: string): boolean {
  const n = parseSalaryAmount(display);
  return n !== null && n > 0;
}

function significantCharsBefore(display: string, caret: number): number {
  let count = 0;
  for (let i = 0; i < caret && i < display.length; i++) {
    const ch = display[i];
    if (ch === ",") continue;
    if (/\d/.test(ch) || ch === ".") count++;
  }
  return count;
}

function caretAfterFormat(formatted: string, significantBefore: number): number {
  if (significantBefore <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    const ch = formatted[i];
    if (ch === ",") continue;
    if (/\d/.test(ch) || ch === ".") {
      seen++;
      if (seen >= significantBefore) return i + 1;
    }
  }
  return formatted.length;
}

/** Format live display and map text caret so typing is not interrupted by commas. */
export function formatSalaryInputChange(
  displayValue: string,
  caret: number
): { value: string; caret: number } {
  const sigBefore = significantCharsBefore(displayValue, caret);
  const value = formatSalaryLive(displayValue);
  return { value, caret: caretAfterFormat(value, sigBefore) };
}