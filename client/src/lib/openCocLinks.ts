export function openCocDetailHref(locale: string, cocNumber: string) {
  return `/${locale}/coc/${encodeURIComponent(cocNumber)}`;
}

export function openCocRequestHref(locale: string, requestId: string) {
  return `/${locale}/ba/requests/${requestId}`;
}

export function isOpenCocNumber(value: string | null | undefined): value is string {
  return Boolean(value && value.trim() && value.trim() !== "—");
}