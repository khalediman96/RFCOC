import { format } from "date-fns";
import { formatDirham } from "dirham";
import { arSA, enUS } from "date-fns/locale";

/** Birth year is digits 4–7 of the normalized 15-digit Emirates ID. */
export function ageFromEmiratesId(emiratesId: string, asOf = new Date()): number | undefined {
  const n = emiratesId.replace(/[\s-]/g, "");
  if (n.length !== 15) return undefined;
  const year = Number(n.slice(3, 7));
  if (year < 1900 || year > asOf.getFullYear()) return undefined;
  return asOf.getFullYear() - year;
}

export function formatEmiratesId(value: string): string {
  const n = value.replace(/[\s-]/g, "");
  if (n.length !== 15) return value;
  return `${n.slice(0, 3)}-${n.slice(3, 7)}-${n.slice(7, 14)}-${n.slice(14)}`;
}

export function formatDateTime(value: string | Date, locale: string) {
  return format(new Date(value), "PPp", {
    locale: locale === "ar" ? arSA : enUS,
  });
}

/** Approval trail / comment sheet (e.g. 16/10/2026 14:35). */
export function formatDateTimeTrail(value: string | Date) {
  return format(new Date(value), "dd/MM/yyyy HH:mm");
}

/** Day / month / year (e.g. 10/11/2026). */
export function formatDateDMY(value: string | Date) {
  return format(new Date(value), "dd/MM/yyyy");
}

/** Short date for pickers (e.g. 25/11/26). */
export function formatDateShort(value: string | Date, locale: string) {
  const d = typeof value === "string" ? new Date(`${value.slice(0, 10)}T12:00:00`) : value;
  if (Number.isNaN(d.getTime())) return typeof value === "string" ? value : "";
  const pattern = locale === "ar" || locale.startsWith("ar") ? "dd/MM/yy" : "dd/MM/yy";
  return format(d, pattern, { locale: locale === "ar" ? arSA : enUS });
}

/** `YYYY-MM` legacy work dates → `YYYY-MM-01`. */
export function normalizeIsoDateValue(value: string): string {
  const v = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  if (/^\d{4}-\d{2}$/.test(v)) return `${v}-01`;
  return v;
}

/** `YYYY-MM` → e.g. Nov 2026 (en) */
export function formatMonthYear(value: string, locale: string): string {
  if (!/^\d{4}-\d{2}$/.test(value)) return value;
  const [y, m] = value.split("-").map(Number);
  const date = new Date(y, m - 1, 1);
  return format(date, "MMM yyyy", { locale: locale === "ar" ? arSA : enUS });
}

/** Shorten long labels in compact UI (select trigger, chips). Full text stays in title/tooltip. */
export function truncateDisplayText(text: string, maxLength = 50): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  const slice = trimmed.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxLength * 0.55 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}...`;
}

export function displayRequestNumber(item: {
  _id: string;
  requestNumber?: string | null;
  status: string;
}) {
  if (item.requestNumber?.trim()) return item.requestNumber.trim();
  const tail = item._id.slice(-8).toUpperCase();
  if (item.status === "IN_PREPARATION") return `DRAFT-${tail}`;
  return `RCOC-${tail}`;
}

function dirhamLocale(locale: string) {
  return locale === "ar" || locale.startsWith("ar") ? "ar-AE" : "en-AE";
}

/** User-entered or stored amount → `formatDirham()` string with Unicode dirham sign (U+20C3). */
export function formatWizardMoneyDisplay(raw: string, locale: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const numeric = trimmed.replace(/[^\d.,-]/g, "").replace(/,/g, "");
  const n = Number(numeric);
  if (!Number.isFinite(n)) return null;

  return formatDirham(n, {
    locale: dirhamLocale(locale),
    decimals: Number.isInteger(n) ? 0 : 2,
  });
}

export function formatWizardMoneyFromNumber(amount: number, locale: string): string {
  return formatDirham(amount, {
    locale: dirhamLocale(locale),
    decimals: Number.isInteger(amount) ? 0 : 2,
  });
}