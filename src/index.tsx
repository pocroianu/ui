import {
  useId,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
} from "react";
import { formatNumber, formatPercent } from "./utils/format.js";
export * from "./utils/format.js";
export * from "./theme/index.js";
export * from "./inputs.js";
type Content = { children: ReactNode };
export type Tone = "default" | "positive" | "warning" | "accent";
export function AppShell({
  children,
  header,
  footer,
}: Content & { header?: ReactNode; footer?: ReactNode }) {
  return (
    <div className="pui-shell">
      {header}
      <main className="pui-wrap">{children}</main>
      {footer}
    </div>
  );
}
export function Header({
  brand,
  nav,
  actions,
}: {
  brand: ReactNode;
  nav?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="pui-header">
      <div className="pui-wrap pui-line">
        <strong>{brand}</strong>
        {nav && <nav>{nav}</nav>}
        {actions}
      </div>
    </header>
  );
}
export function Footer({ children }: Content) {
  return <footer className="pui-wrap pui-footer">{children}</footer>;
}
export function Card({
  children,
  title,
  subtitle,
  badge,
  action,
  density = "normal",
}: Content & {
  title?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  action?: ReactNode;
  density?: "compact" | "normal" | "roomy";
}) {
  return (
    <section className={"pui-card pui-" + density}>
      {title || subtitle || badge || action ? (
        <div className="pui-line pui-head">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <div className="pui-muted">{subtitle}</div>}
          </div>
          {badge}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
export function StatCard({
  label,
  value,
  context,
  tone = "default",
}: {
  label: ReactNode;
  value: ReactNode;
  context?: ReactNode;
  tone?: Tone;
}) {
  return (
    <Card density="compact">
      <div className="pui-muted">{label}</div>
      <strong className="pui-stat pui-nums" data-pui-tone={tone}>
        {value}
      </strong>
      <div className="pui-muted">{context}</div>
    </Card>
  );
}
export function MetricStrip({ children }: Content) {
  return <div className="pui-strip">{children}</div>;
}
export function Button({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={"pui-button " + className} {...props} />
  );
}
export function Badge({
  children,
  tone = "default",
}: Content & { tone?: Tone }) {
  return (
    <span className="pui-badge" data-pui-tone={tone}>
      {children}
    </span>
  );
}
export function Tooltip({
  children,
  label = "More information",
}: Content & { label?: string }) {
  const id = useId();
  const [open, set] = useState(false);
  return (
    <span
      className="pui-tip"
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
      onBlur={() => set(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onClick={() => set(true)}
        onFocus={() => set(true)}
      >
        ?
      </button>
      <span hidden={!open} id={id} role="tooltip">
        {children}
      </span>
    </span>
  );
}
export function EmptyState({
  title,
  children,
  action,
}: {
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="pui-empty">
      <strong>{title}</strong>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function BreakdownList({ children }: Content) {
  return <dl className="pui-list">{children}</dl>;
}
export function BreakdownRow({
  label,
  value,
  emphasis = "normal",
}: {
  label: ReactNode;
  value: ReactNode;
  emphasis?: "normal" | "subtotal" | "total";
}) {
  return (
    <div className={"pui-line pui-" + emphasis}>
      <dt>{label}</dt>
      <dd className="pui-nums">{value}</dd>
    </div>
  );
}
export type Segment = { label: string; value: number; color?: string };
export function BreakdownBar({
  items,
  label = "Breakdown",
  format = (n) => formatNumber(n, "ro-RO", { maximumFractionDigits: 20 }),
  locale = "ro-RO",
}: {
  items: readonly Segment[];
  label?: string;
  format?: (n: number) => string;
  locale?: string;
}) {
  const [active, set] = useState<number | null>(null);
  const parts = items.filter((x) => x.value > 0 && Number.isFinite(x.value));
  const total = parts.reduce((s, x) => s + x.value, 0);
  if (!total) return <EmptyState title="No positive amounts" />;
  const color = (i: number) =>
    parts[i].color ?? "var(--pui-series-" + (i % 5) + ")";
  return (
    <div
      role="group"
      aria-label={label}
      className="pui-chart"
      onMouseLeave={() => set(null)}
    >
      <div className="pui-track" aria-hidden="true">
        {parts.map((p, i) => (
          <span
            key={p.label}
            style={{
              flex: p.value,
              backgroundColor: color(i),
              opacity: active === null || active === i ? 1 : 0.35,
            }}
            onMouseEnter={() => set(i)}
          />
        ))}
      </div>
      {parts.map((p, i) => (
        <button
          type="button"
          key={p.label}
          className="pui-legend pui-nums"
          aria-label={[
            p.label,
            format(p.value),
            formatPercent(p.value / total, locale),
          ].join(" ")}
          aria-pressed={active === i}
          onMouseEnter={() => set(i)}
          onClick={() => set(i)}
          onFocus={() => set(i)}
          onBlur={() => set(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") set(null);
          }}
        >
          <i style={{ backgroundColor: color(i) }} />
          {p.label}
          <strong>{format(p.value)}</strong>
          <span>{formatPercent(p.value / total, locale)}</span>
        </button>
      ))}
    </div>
  );
}
