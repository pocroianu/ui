import type { AnimatedNumberProps } from "../components/metrics.js";

export function RollingValue({
  value,
  format,
}: Required<Pick<AnimatedNumberProps, "value" | "format">>) {
  return <>{format(value)}</>;
}
