/** HoH replacement reasons per Figma / product dropdown */
export const HOH_CHANGE_REASONS = [
  "CONVICTED",
  "DECEASED",
  "HOH_RELEASED",
  "OTHER",
] as const;

export type HohChangeReason = (typeof HOH_CHANGE_REASONS)[number];