import { Button } from "./button.js";
import { cn } from "../lib/cn.js";
import { formatPercent } from "../utils/format.js";
import { changeTone, compareValues, formatChange, type Better } from "../utils/compare.js";

export interface ResultComparisonProps {
  label: string;
  value: number;
  baseline: number | null;
  onBaselineChange: (value: number | null) => void;
  locale?: string;
  options?: Intl.NumberFormatOptions;
  pinLabel?: string;
  clearLabel?: string;
  baselineLabel?: string;
  changeLabel?: string;
  /** Color the change by whether it is an improvement. */
  better?: Better;
  /** Add the relative change after the absolute one. */
  showPercent?: boolean;
  className?: string;
}

export function ResultComparison({
  label,
  value,
  baseline,
  onBaselineChange,
  locale = "ro-RO",
  options,
  pinLabel = "Pin result",
  clearLabel = "Clear comparison",
  baselineLabel = "Pinned",
  changeLabel = "Change",
  better,
  showPercent = false,
  className,
}: ResultComparisonProps) {
  const format = new Intl.NumberFormat(locale, options);
  const pinned = baseline !== null;
  const change = pinned ? compareValues(value, baseline) : null;
  const delta = change ? formatChange(change.delta, locale, options) : null;
  const flat = delta === formatChange(0, locale, options);
  return (
    <div data-slot="result-comparison" className={cn("pui-comparison pui-nums", className)}>
      <div className="pui-comparison-head">
        <div>
          <div className="pui-field-label">{label}</div>
          <output aria-label={label}>{format.format(value)}</output>
        </div>
        <Button size="sm" variant="outline" onClick={() => onBaselineChange(pinned ? null : value)}>
          {pinned ? clearLabel : pinLabel}
        </Button>
      </div>
      {pinned && (
        <dl aria-live="polite" aria-atomic="true">
          <div>
            <dt>{baselineLabel}</dt>
            <dd>{format.format(baseline)}</dd>
          </div>
          <div>
            <dt>{changeLabel}</dt>
            <dd data-pui-tone={flat || !change ? "default" : changeTone(change.delta, better)}>
              {delta}
              {showPercent && change && change.ratio !== null && !flat
                ? " (" +
                  formatPercent(change.ratio, locale, {
                    maximumFractionDigits: 1,
                    signDisplay: "exceptZero",
                  }) +
                  ")"
                : null}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
