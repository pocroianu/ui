import type { ReactNode } from "react";
import { DataTable, type DataColumn } from "./table.js";
import { SelectField } from "./fields.js";
import { cn } from "../lib/cn.js";
import { formatNumber, formatPercent } from "../utils/format.js";
import { changeTone, compareValues, formatChange, type Better } from "../utils/compare.js";

export interface ScenarioMetric {
  key: string;
  label: string;
  options?: Intl.NumberFormatOptions;
  better?: Better;
  /** Add the relative change after the absolute one. */
  showPercent?: boolean;
  /** The values are already changes. Show them signed, without another difference. */
  signed?: boolean;
}

export interface Scenario {
  id: string;
  label: string;
  note?: ReactNode;
  color?: string;
  values: Readonly<Record<string, number | null | undefined>>;
}

export interface ScenarioComparisonProps {
  label: string;
  metrics: readonly ScenarioMetric[];
  scenarios: readonly Scenario[];
  baselineId: string;
  /** Provide this to let people choose what the others are compared against. */
  onBaselineChange?: (id: string) => void;
  locale?: string;
  metricLabel?: string;
  baselineLabel?: string;
  selectLabel?: string;
  className?: string;
}

export function ScenarioComparison({
  label,
  metrics,
  scenarios,
  baselineId,
  onBaselineChange,
  locale = "ro-RO",
  metricLabel = "Metric",
  baselineLabel = "Baseline",
  selectLabel = "Compare against",
  className,
}: ScenarioComparisonProps) {
  const baseline = scenarios.find((s) => s.id === baselineId);

  function change(metric: ScenarioMetric, value: number) {
    const base = baseline?.values[metric.key];
    if (base === null || base === undefined) return null;
    const { delta, ratio } = compareValues(value, base);
    const text = formatChange(delta, locale, metric.options);
    // A difference that rounds away is not a gain or a loss.
    const flat = text === formatChange(0, locale, metric.options);
    return (
      <span
        className="pui-delta"
        data-pui-tone={flat ? "default" : changeTone(delta, metric.better)}
      >
        {text}
        {metric.showPercent && !flat && ratio !== null
          ? " (" +
            formatPercent(ratio, locale, { maximumFractionDigits: 1, signDisplay: "exceptZero" }) +
            ")"
          : null}
      </span>
    );
  }

  const columns: DataColumn<ScenarioMetric>[] = [
    { key: "metric", header: metricLabel, rowHeader: true, cell: (m) => m.label },
    ...scenarios.map((s): DataColumn<ScenarioMetric> => ({
      key: "scenario-" + s.id,
      label: s.label,
      align: "end",
      header: (
        <span className="pui-scenario">
          <span className="pui-scenario-name">
            {s.color ? (
              <i className="pui-swatch" style={{ backgroundColor: s.color }} aria-hidden="true" />
            ) : null}
            {s.label}
          </span>
          {s.id === baselineId || s.note ? (
            <span className="pui-scenario-note">{s.note ?? baselineLabel}</span>
          ) : null}
        </span>
      ),
      cell: (m) => {
        const value = s.values[m.key];
        if (value === null || value === undefined || !Number.isFinite(value)) return "—";
        if (m.signed) {
          const text = formatChange(value, locale, m.options);
          const flat = text === formatChange(0, locale, m.options);
          return (
            <span
              className="pui-delta"
              data-pui-tone={flat ? "default" : changeTone(value, m.better)}
            >
              {text}
            </span>
          );
        }
        return (
          <>
            <strong>{formatNumber(value, locale, m.options)}</strong>
            {s.id === baselineId ? null : change(m, value)}
          </>
        );
      },
    })),
  ];

  return (
    <div data-slot="scenario-comparison" className={cn("pui-scenarios pui-nums", className)}>
      {onBaselineChange ? (
        <SelectField
          label={selectLabel}
          value={baselineId}
          onChange={onBaselineChange}
          options={scenarios.map((s) => ({ value: s.id, label: s.label }))}
        />
      ) : null}
      <DataTable
        label={label}
        columns={columns}
        rows={metrics}
        getRowKey={(m) => m.key}
        locale={locale}
      />
    </div>
  );
}
