export function scrollToBaSectionHeadDecision(): void {
  const el = document.getElementById("ba-section-head-decision");
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}