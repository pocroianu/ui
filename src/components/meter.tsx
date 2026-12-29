import type { CSSProperties } from "react";
import { cn } from "../lib/cn.js";

export interface MeterProps {
  /** Accessible name. Show it on screen with the surrounding text. */
  label: string;
  value: number;
  min?: number;
  max: number;
  /** Localized text for the current value, such as "41,5%". */
  valueText?: string;
  color?: string;
  /** A marked comparison point, such as a national average. */
  reference?: number;
  size?: "sm" | "md";
  className?: string;
}

export function Meter({
  label,
  value,
  min = 0,
  max,
  valueText,
  color,
  reference,
  size = "md",
  className,
}: MeterProps) {
  const share = (n: number) =>
    max > min && Number.isFinite(n)
      ? Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100))
      : 0;
  return (
    <div
      data-slot="meter"
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min}
      aria-valuetext={valueText}
      data-size={size}
      className={cn("pui-meter", className)}
      style={
        {
          "--pui-value": share(value),
          ...(color ? { "--pui-meter-color": color } : {}),
        } as CSSProperties
      }
    >
      <span className="pui-meter-track">
        <span className="pui-meter-fill" />
      </span>
      {reference !== undefined ? (
        <span className="pui-meter-mark" style={{ left: share(reference) + "%" }} />
      ) : null}
    </div>
  );
}
