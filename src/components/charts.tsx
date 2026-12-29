import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DataTable } from "./table.js";
import { EmptyState } from "./layout.js";
import { cn } from "../lib/cn.js";
import { formatNumber } from "../utils/format.js";
import {
  areaPath,
  columnPath,
  linePath,
  linearScale,
  nearestIndex,
  niceTicks,
  type Point,
} from "../utils/chart.js";

export interface ChartSeries {
  label: string;
  /** One value per category. Null marks missing data. */
  values: readonly (number | null)[];
  color?: string;
}

export interface LineSeries extends ChartSeries {
  dashed?: boolean;
  area?: boolean;
  /** Override individual markers, for example to flag years above an average. */
  pointColor?: (index: number) => string | undefined;
}

interface ChartBaseProps {
  /** Names the chart for assistive technology. */
  label: string;
  /** Category names along the horizontal axis, usually periods. */
  labels: readonly string[];
  format?: (value: number) => string;
  /** Shorter text for the vertical axis. Large values are compact by default. */
  formatTick?: (value: number) => string;
  locale?: string;
  height?: number;
  /** A horizontal limit or target. */
  reference?: { label: string; value: number };
  categoryLabel?: string;
  /** Text of the control that opens the exact values. Use false if the page already lists them. */
  tableLabel?: string | false;
  emptyLabel?: string;
  className?: string;
}

export interface LineChartProps extends ChartBaseProps {
  series: readonly LineSeries[];
  /** Start the axis at zero. Turn it off when only the shape matters. */
  zero?: boolean;
  /** Draw across missing values. */
  spanGaps?: boolean;
}

export interface BarChartProps extends ChartBaseProps {
  series: readonly ChartSeries[];
  stacked?: boolean;
}

interface Frame {
  y: (value: number) => number;
  x: (index: number) => number;
  band: number;
  active: number | null;
}

const seriesColor = (series: ChartSeries, i: number) =>
  series.color ?? `var(--pui-series-${i % 5})`;

const finite = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

function Plot({
  label,
  labels,
  series,
  format,
  formatTick,
  locale = "ro-RO",
  height = 300,
  reference,
  categoryLabel = "Period",
  tableLabel = "View data",
  emptyLabel = "No data yet",
  className,
  extent,
  bands,
  children,
}: ChartBaseProps & {
  series: readonly LineSeries[];
  extent: readonly number[];
  bands: boolean;
  children: (frame: Frame) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [picked, setPicked] = useState<number | null>(null);
  const count = labels.length;
  const hasData = count > 0 && series.some((s) => s.values.some(finite));

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // Draw at the real width so axis text keeps its size on a phone.
    // The SVG aspect ratio can resize its own container. Commit outside observer delivery.
    let frame = 0;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.width);
      cancelAnimationFrame(frame);
      if (next > 0) frame = requestAnimationFrame(() => setWidth(next));
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [hasData]);

  if (!hasData) return <EmptyState title={emptyLabel} />;

  const show = format ?? ((n: number) => formatNumber(n, locale, { maximumFractionDigits: 2 }));
  const reach = reference ? [...extent, reference.value] : extent;
  const ticks = niceTicks(Math.min(...reach), Math.max(...reach));
  const peak = Math.max(...ticks.map(Math.abs));
  const tick =
    formatTick ??
    ((n: number) =>
      formatNumber(n, locale, {
        notation: peak >= 10000 ? "compact" : "standard",
        maximumFractionDigits: peak < 10 ? 2 : 1,
      }));
  const tickText = ticks.map(tick);
  const labelWidth = Math.max(...labels.map((l) => l.length)) * 7;

  const top = 10;
  const bottom = height - 26;
  const left = Math.min(width * 0.3, Math.max(...tickText.map((t) => t.length)) * 6.8 + 12);
  const right = width - (bands ? 2 : Math.min(28, labelWidth / 2 + 2));
  const band = (right - left) / (bands ? count : Math.max(1, count - 1));
  const first = bands ? left + band / 2 : count === 1 ? (left + right) / 2 : left;
  const x = (i: number) => first + i * band;
  const y = linearScale([ticks[0], ticks[ticks.length - 1]], [bottom, top]);
  const every = Math.max(1, Math.ceil((labelWidth + 14) / band));

  const active = picked === null ? null : Math.min(picked, count - 1);
  const shown = active ?? count - 1;
  const entries = [
    ...series.map((s, i) => ({
      label: s.label,
      color: seriesColor(s, i),
      dashed: s.dashed,
      values: s.values,
    })),
    ...(reference
      ? [
          {
            label: reference.label,
            color: "var(--pui-ink-secondary)",
            dashed: true,
            values: labels.map(() => reference.value),
          },
        ]
      : []),
  ];
  const read = (value: number | null | undefined) => (finite(value) ? show(value) : "—");

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const next: Record<string, number> = {
      ArrowLeft: shown - 1,
      ArrowDown: shown - 1,
      ArrowRight: shown + 1,
      ArrowUp: shown + 1,
      PageDown: shown - Math.max(1, Math.round(count / 10)),
      PageUp: shown + Math.max(1, Math.round(count / 10)),
      Home: 0,
      End: count - 1,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    setPicked(Math.min(count - 1, Math.max(0, next[e.key])));
  }

  function inspect(clientX: number) {
    const box = ref.current!.getBoundingClientRect();
    if (!box.width) return;
    setPicked(nearestIndex(((clientX - box.left) / box.width) * width, first, band, count));
  }

  return (
    <div data-slot="chart" className={cn("pui-plot-wrap pui-nums", className)}>
      <div className="pui-plot-readout">
        <span className="pui-plot-period">{labels[shown]}</span>
        <ul className="pui-plot-keys">
          {entries.map((s) => (
            <li key={s.label}>
              <i
                className={bands && !s.dashed ? "pui-swatch" : "pui-line-key"}
                data-dashed={s.dashed ? "true" : undefined}
                style={{ color: s.color }}
                aria-hidden="true"
              />
              <span>{s.label}</span>
              <strong>{read(s.values[shown])}</strong>
            </li>
          ))}
        </ul>
      </div>
      {/* A slider lets keyboards and touch screen readers step through the categories. */}
      <div
        ref={ref}
        className="pui-plot"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={shown + 1}
        aria-valuetext={
          labels[shown] +
          ": " +
          entries.map((s) => s.label + " " + read(s.values[shown])).join(", ")
        }
        onKeyDown={onKeyDown}
        onFocus={() => setPicked((i) => i ?? count - 1)}
        onBlur={() => setPicked(null)}
        onPointerDown={(e) => inspect(e.clientX)}
        onPointerMove={(e) => inspect(e.clientX)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && document.activeElement !== ref.current) setPicked(null);
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
          {ticks.map((t, i) => (
            <g key={t}>
              <line
                className={t === 0 ? "pui-axis" : "pui-grid"}
                x1={left}
                x2={width}
                y1={y(t)}
                y2={y(t)}
              />
              <text className="pui-tick" x={left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                {tickText[i]}
              </text>
            </g>
          ))}
          {labels.map((text, i) =>
            i % every === 0 ? (
              <text key={i} className="pui-tick" x={x(i)} y={height - 6} textAnchor="middle">
                {text}
              </text>
            ) : null,
          )}
          {active !== null && !bands ? (
            <line className="pui-crosshair" x1={x(active)} x2={x(active)} y1={top} y2={bottom} />
          ) : null}
          {active !== null && bands ? (
            <rect
              className="pui-band"
              x={x(active) - band / 2}
              y={top}
              width={band}
              height={bottom - top}
            />
          ) : null}
          {bands ? children({ x, y, band, active }) : null}
          {reference ? (
            <line
              className="pui-reference"
              x1={left}
              x2={width}
              y1={y(reference.value)}
              y2={y(reference.value)}
            />
          ) : null}
          {bands ? null : children({ x, y, band, active })}
        </svg>
      </div>
      {tableLabel === false ? null : (
        <details className="pui-plot-data">
          <summary>{tableLabel}</summary>
          <DataTable
            label={label}
            layout="scroll"
            locale={locale}
            rows={labels}
            getRowKey={(_, i) => i}
            columns={[
              { key: "category", header: categoryLabel, rowHeader: true, cell: (text) => text },
              ...entries.map((s, n) => ({
                key: "series-" + n,
                header: s.label,
                align: "end" as const,
                cell: (_: string, i: number) => read(s.values[i]),
              })),
            ]}
          />
        </details>
      )}
    </div>
  );
}

/** Change over time. Use at most five series. */
export function LineChart({ series, zero = true, spanGaps = false, ...props }: LineChartProps) {
  const values = series.flatMap((s) => s.values.filter(finite));
  // Colons from useId are not safe inside url().
  const gradient = "pui-" + useId().replace(/\W/g, "") + "-";
  return (
    <Plot
      {...props}
      series={series}
      bands={false}
      extent={zero || series.some((s) => s.area) ? [0, ...values] : values}
    >
      {({ x, y, active }) => {
        const drawn = series.map((s, i) => ({
          s,
          color: seriesColor(s, i),
          points: props.labels.map((_, n): Point | null => {
            const value = s.values[n];
            return finite(value) ? { x: x(n), y: y(value) } : null;
          }),
        }));
        return (
          <>
            {drawn.map(({ s, color, points }, i) =>
              s.area ? (
                <g key={s.label}>
                  <linearGradient id={gradient + i} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={color} stopOpacity="0.28" />
                    <stop offset="1" stopColor={color} stopOpacity="0.02" />
                  </linearGradient>
                  <path d={areaPath(points, y(0))} fill={`url(#${gradient + i})`} />
                </g>
              ) : null,
            )}
            {drawn.map(({ s, color, points }) => {
              const last = points.reduce((found, p, n) => (p ? n : found), -1);
              return (
                <g key={s.label}>
                  <path
                    className="pui-line"
                    data-dashed={s.dashed ? "true" : undefined}
                    d={linePath(points, spanGaps)}
                    stroke={color}
                  />
                  {points.map((p, n) => {
                    // Mark isolated values, which draw no line, as well as the ends.
                    const alone = !points[n - 1] && !points[n + 1];
                    const custom = s.pointColor?.(n);
                    return p && (n === active || n === last || alone || custom) ? (
                      <g key={n} fill={custom ?? color}>
                        {n === active ? (
                          <circle className="pui-halo" cx={p.x} cy={p.y} r={12} />
                        ) : null}
                        <circle
                          className="pui-dot"
                          cx={p.x}
                          cy={p.y}
                          r={n === active ? 6 : custom ? 4 : 5}
                        />
                      </g>
                    ) : null;
                  })}
                </g>
              );
            })}
          </>
        );
      }}
    </Plot>
  );
}

/** Amounts per period, side by side or stacked. Bars always start at zero. */
export function BarChart({ series, stacked = false, ...props }: BarChartProps) {
  const totals = props.labels.flatMap((_, i) => {
    const values = series.map((s) => s.values[i]).filter(finite);
    return stacked
      ? [
          values.filter((v) => v > 0).reduce((a, b) => a + b, 0),
          values.filter((v) => v < 0).reduce((a, b) => a + b, 0),
        ]
      : values;
  });
  return (
    <Plot {...props} series={series} bands extent={[0, ...totals]}>
      {({ x, y, band }) => {
        const lanes = stacked ? 1 : series.length;
        const thickness = Math.max(1, Math.min(40, (band * 0.72 - 2 * (lanes - 1)) / lanes));
        const group = lanes * thickness + (lanes - 1) * 2;
        return props.labels.map((_, i) => {
          const parts = series.map((s) => (finite(s.values[i]) ? s.values[i] : 0));
          const ends = [1, -1].map((sign) =>
            parts.reduce((last, v, n) => (v * sign > 0 ? n : last), -1),
          );
          let above = 0;
          let below = 0;
          return (
            <g key={i}>
              {parts.map((value, n) => {
                if (!value) return null;
                const from = stacked ? (value > 0 ? above : below) : 0;
                if (value > 0) above += value;
                else below += value;
                // Leave a surface gap between touching segments.
                const sign = value > 0 ? 1 : -1;
                const base = y(from) - (stacked && from ? 2 * sign : 0);
                const end = y(from + value);
                if ((base - end) * sign <= 0) return null;
                const outer = !stacked || ends[value > 0 ? 0 : 1] === n;
                return (
                  <path
                    key={series[n].label}
                    d={columnPath(
                      x(i) - group / 2 + (stacked ? 0 : n * (thickness + 2)),
                      base,
                      end,
                      thickness,
                      outer ? 6 : 0,
                    )}
                    fill={seriesColor(series[n], n)}
                  />
                );
              })}
            </g>
          );
        });
      }}
    </Plot>
  );
}
