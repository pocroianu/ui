/** Which direction is an improvement. Leave it out when a change is neither good nor bad. */
export type Better = "higher" | "lower";

export interface Change {
  delta: number;
  /** Change relative to the baseline, or null when the baseline is zero. */
  ratio: number | null;
}

export function compareValues(value: number, baseline: number): Change {
  const delta = value - baseline;
  return { delta, ratio: baseline === 0 ? null : delta / Math.abs(baseline) };
}

export function formatChange(
  delta: number,
  locale = "ro-RO",
  options: Intl.NumberFormatOptions = {},
) {
  return new Intl.NumberFormat(locale, { ...options, signDisplay: "exceptZero" }).format(delta);
}

export function changeTone(delta: number, better?: Better) {
  if (!better || !delta) return "default";
  return delta > 0 === (better === "higher") ? "positive" : "destructive";
}
