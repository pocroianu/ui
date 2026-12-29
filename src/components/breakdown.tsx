import { useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn.js";
import { formatNumber, formatPercent } from "../utils/format.js";
import { EmptyState } from "./layout.js";

export function BreakdownList({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <dl data-slot="breakdown-list" className={cn("pui-list", className)}>
      {children}
    </dl>
  );
}

export function BreakdownRow({
  label,
  value,
  note,
  emphasis = "normal",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  emphasis?: "normal" | "subtotal" | "total";
  className?: string;
}) {
  return (
    <div
      data-slot="breakdown-row"
      data-emphasis={emphasis}
      className={cn("pui-list-row", `pui-row-${emphasis}`, className)}
    >
      <dt className="pui-row-label">
        <span>{label}</span>
        {note ? <span className="pui-row-note">{note}</span> : null}
      </dt>
      <dd className="pui-row-value pui-nums">{value}</dd>
    </div>
  );
}

export type Segment = { label: string; value: number; color?: string };

export function BreakdownBar({
  items,
  label = "Breakdown",
  format = (n) => formatNumber(n, "ro-RO", { maximumFractionDigits: 20 }),
  locale = "ro-RO",
  className,
}: {
  items: readonly Segment[];
  label?: string;
  format?: (n: number) => string;
  locale?: string;
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const activeAtPress = useRef<number | null>(null);
  const parts = items.filter((x) => x.value > 0 && Number.isFinite(x.value));
  const total = parts.reduce((sum, x) => sum + x.value, 0);

  if (!total) {
    return <EmptyState title="No positive amounts" />;
  }

  const color = (i: number) =>
    parts[i].color ?? `var(--pui-series-${i % 5})`;

  const activePart = active !== null && parts[active] ? parts[active] : null;

  return (
    <div
      data-slot="breakdown-bar"
      role="group"
      aria-label={label}
      className={cn("pui-chart", className)}
      onMouseLeave={() => setActive(null)}
    >
      <div className="pui-chart-readout pui-nums" aria-live="polite">
        <span className="pui-readout-name">
          {activePart ? activePart.label : "Total"}
        </span>
        <span className="pui-readout-figures">
          <strong>{format(activePart ? activePart.value : total)}</strong>
          <span className="pui-readout-share">
            {formatPercent(activePart ? activePart.value / total : 1, locale)}
          </span>
        </span>
      </div>

      <div className="pui-track" aria-hidden="true">
        {parts.map((p, i) => {
          const dimmed = active !== null && active !== i;
          return (
            <span
              key={p.label}
              className="pui-track-segment"
              style={{
                opacity: dimmed ? 0.28 : 1,
                transform: active === i ? "scaleY(1.12)" : undefined,
                flex: p.value,
                backgroundColor: color(i),
              }}
              onMouseEnter={() => setActive(i)}
            />
          );
        })}
      </div>

      <div className="pui-legend-list">
        {parts.map((p, i) => {
          const share = formatPercent(p.value / total, locale);
          const isPressed = active === i;
          return (
            <button
              type="button"
              key={p.label}
              className="pui-legend pui-nums"
              data-active={isPressed ? "true" : "false"}
              aria-label={[p.label, format(p.value), share].join(" ")}
              aria-pressed={isPressed}
              onMouseEnter={() => setActive(i)}
              onPointerDown={() => {
                activeAtPress.current = active;
              }}
              // A tap also sends hover and focus, so toggle from the state before the press.
              onClick={(e) => setActive((e.detail ? activeAtPress.current : active) === i ? null : i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setActive(null);
              }}
            >
              <span className="pui-legend-left">
                <i className="pui-swatch" style={{ backgroundColor: color(i) }} aria-hidden="true" />
                <span className="pui-legend-name">{p.label}</span>
              </span>
              <span className="pui-legend-right">
                <strong>{format(p.value)}</strong>
                <span className="pui-legend-share">{share}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
