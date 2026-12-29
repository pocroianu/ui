import { Button } from "./button.js";
import { cn } from "../lib/cn.js";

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
  className,
}: ResultComparisonProps) {
  const format = new Intl.NumberFormat(locale, options);
  const pinned = baseline !== null;
  const delta = pinned
    ? new Intl.NumberFormat(locale, { ...options, signDisplay: "exceptZero" }).format(
        value - baseline,
      )
    : null;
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
            <dd>{delta}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
