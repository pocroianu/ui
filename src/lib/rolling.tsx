import { useState, useEffect } from "react";
import { useSpring, useReducedMotion } from "motion/react";
import type { AnimatedNumberProps } from "../components/metrics.js";

export function RollingValue(props: Required<Pick<AnimatedNumberProps, "value" | "format">>) {
  return useReducedMotion() ? <>{props.format(props.value)}</> : <SpringValue {...props} />;
}

function SpringValue({ value, format }: Required<Pick<AnimatedNumberProps, "value" | "format">>) {
  const spring = useSpring(value, { stiffness: 260, damping: 30, mass: 0.7 });
  const [display, setDisplay] = useState(value);
  useEffect(() => spring.on("change", setDisplay), [spring]);
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <>{format(display)}</>;
}
