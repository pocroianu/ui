import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion, useSpring } from "motion/react";
import { cn } from "../lib/cn.js";
import { formatNumber } from "../utils/format.js";
import type { Tone } from "./button.js";

export interface AnimatedNumberProps {
  value: number;
  format?: (value: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  format = (n) => formatNumber(Math.round(n), "en-US"),
  className,
}: AnimatedNumberProps) {
  const reducedMotion = useReducedMotion();
  const spring = useSpring(value, { stiffness: 260, damping: 30, mass: 0.7 });
  const [display, setDisplay] = useState(() => format(value));

  useEffect(() => {
    if (reducedMotion) {
      spring.jump(value);
      setDisplay(format(value));
      return;
    }
    spring.set(value);
  }, [value, reducedMotion, spring, format]);

  useEffect(() => {
    if (reducedMotion) return;
    const unsubscribe = spring.on("change", (latest) => {
      setDisplay(format(latest));
    });
    return unsubscribe;
  }, [spring, format, reducedMotion]);

  return (
    <span data-slot="animated-number" className={cn("pui-nums", className)}>
      {display}
    </span>
  );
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
