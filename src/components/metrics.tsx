import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion, useSpring } from "motion/react";
import { cn } from "../lib/cn.js";
import { formatNumber } from "../utils/format.js";
import type { Tone } from "./button.js";

export interface AnimatedNumberProps {
  /** Display live results without interpolating intermediate amounts. */
  instant?: boolean;
  value: number;
  format?: (value: number) => string;
  className?: string;
}

export function AnimatedNumber({
  instant = false,
  value,
  format = (n) => formatNumber(Math.round(n), "en-US"),
  className,
}: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  return (
    <span data-slot="animated-number" className={cn("pui-nums", className)}>
      {instant || reducedMotion ? format(value) : <RollingValue value={value} format={format} />}
    </span>
  );
}

function RollingValue({ value, format }: Required<Pick<AnimatedNumberProps, "value" | "format">>) {
  const spring = useSpring(value, { stiffness: 260, damping: 30, mass: 0.7 });
  const [display, setDisplay] = useState(value);
  useEffect(() => spring.on("change", setDisplay), [spring]);
  useEffect(() => { spring.set(value); }, [spring, value]);
  return <>{format(display)}</>;
}

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  context?: ReactNode;
  delta?: ReactNode;
  tone?: Tone;
  className?: string;
}

export function StatCard({
  label,
  value,
  context,
  delta,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <div data-slot="stat-card" className={cn("pui-stat-card", className)}>
      <div className="pui-stat-head">
        <span className="pui-stat-label">{label}</span>
        {delta ? (
          <span className="pui-stat-delta pui-nums" data-pui-tone={tone}>
            {delta}
          </span>
        ) : null}
      </div>
      <strong className="pui-stat-value pui-nums" data-pui-tone={tone}>
        {value}
      </strong>
      {context ? <div className="pui-stat-context">{context}</div> : null}
    </div>
  );
}

export function MetricStrip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="metric-strip" className={cn("pui-strip", className)}>
      {children}
    </div>
  );
}
