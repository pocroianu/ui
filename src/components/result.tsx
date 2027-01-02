import type { CSSProperties, ReactNode } from "react";
import { cn } from "../lib/cn.js";
import { changeTone, compareValues, formatChange, type Better } from "../utils/compare.js";
import { formatPercent } from "../utils/format.js";

export interface ResultPanelProps {
  label: ReactNode;
  value: ReactNode;
  context?: ReactNode;
  action?: ReactNode;
  /** Turns the engraving. A share from 0 to 1 makes it follow the result. Decorative only. */
  share?: number;
  /** ResultFact entries. */
  children?: ReactNode;
  className?: string;
}

/** The main answer on a page. Use one per view. */
export function ResultPanel({
  label,
  value,
  context,
  action,
  share = 0,
  children,
  className,
}: ResultPanelProps) {
  const turn = Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 0;
  return (
    <section
      data-slot="result-panel"
      className={cn("pui-result", className)}
      style={{ "--pui-share": turn } as CSSProperties}
    >
      <div className="pui-result-head">
        <span className="pui-result-label">{label}</span>
        {action}
      </div>
      <strong className="pui-result-value pui-nums">{value}</strong>
      {context ? <div className="pui-result-context">{context}</div> : null}
      {children ? <dl className="pui-result-facts pui-nums">{children}</dl> : null}
    </section>
  );
}

export function ResultFact({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export interface ResultChangeProps {
  value: number;
  baseline: number;
  /** Describes the comparison baseline, e.g. "vs. standard regime". */
  against: ReactNode;
  /** Formats the signed delta. Defaults to formatChange(delta, locale). */
  formatDelta?: (delta: number) => string;
  /** Rounds value and baseline before diffing so the delta agrees with rounded figures. */
  round?: (value: number) => number;
  locale?: string;
  better?: Better;
  /** Includes the relative percentage when it does not round to zero. */
  showPercent?: boolean;
  /** Subtle 150ms opacity fade after a discrete pointer action. Keep false for keyboard/drag. */
  fade?: boolean;
  /** Shown when the rounded values are equal. */
  neutral?: ReactNode;
  className?: string;
}

/** Persistent change receipt inside ResultPanel's context slot. */
export function ResultChange({
  value,
  baseline,
  against,
  formatDelta,
  round = Math.round,
  locale = "ro-RO",
  better,
  showPercent = true,
  fade = false,
  neutral,
  className,
}: ResultChangeProps) {
  const current = round(value);
  const base = round(baseline);
  const { delta, ratio } = compareValues(current, base);
  const tone = changeTone(delta, better);

  if (delta === 0) {
    return (
      <span
        data-slot="result-change"
        className={cn("pui-result-change pui-nums", className)}
        data-fade={fade ? "" : undefined}
      >
        {neutral ?? against}
      </span>
    );
  }

  const signed = formatDelta ? formatDelta(delta) : formatChange(delta, locale);
  const pct =
    showPercent && ratio !== null && Math.round(Math.abs(ratio) * 1000) > 0
      ? formatPercent(ratio, locale, { maximumFractionDigits: 1, signDisplay: "exceptZero" })
      : null;

  return (
    <span
      data-slot="result-change"
      className={cn("pui-result-change pui-nums", className)}
      data-fade={fade ? "" : undefined}
    >
      <strong className="pui-result-delta" data-pui-tone={tone}>
        {pct ? `${signed} (${pct})` : signed}
      </strong>{" "}
      {against}
    </span>
  );
}
