/** Personas shown on the home gateway (BA + Applications). */
export const GATEWAY_VISIBLE_PERSONAS = [
  "cm-with-sh",
  "cm-no-sh",
  "ba-section-head",
  "ba-director",
  "ap-section-head",
] as const;

export const BA_PERSONA_ORDER = [
  "cm-with-sh",
  "cm-no-sh",
  "ba-section-head",
  "ba-director",
] as const;

export const AP_PERSONA_ORDER = ["ap-section-head"] as const;

export function isGatewayVisiblePersona(personaId: string): boolean {
  return (GATEWAY_VISIBLE_PERSONAS as readonly string[]).includes(personaId);
}

export function sortPersonas<T extends { personaId: string }>(
  personas: T[],
  order: readonly string[]
): T[] {
  const rank = new Map(order.map((id, i) => [id, i]));
  return [...personas].sort(
    (a, b) => (rank.get(a.personaId) ?? 99) - (rank.get(b.personaId) ?? 99)
  );
}
