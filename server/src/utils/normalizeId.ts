export function normalizeId(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export function formatEmiratesId(value: string): string {
  const n = normalizeId(value);
  if (n.length !== 15) return value;
  return `${n.slice(0, 3)}-${n.slice(3, 7)}-${n.slice(7, 14)}-${n.slice(14)}`;
}