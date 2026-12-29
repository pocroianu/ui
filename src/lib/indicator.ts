import { useRef } from "react";

const SPRING = { type: "spring", stiffness: 480, damping: 36 } as const;

/** Glides an indicator after a pointer press and moves it at once after a key press. */
export function useIndicatorMotion(value: unknown) {
  const state = useRef({ keyboard: false, value, group: 0 }).current;
  // Motion draws one frame at the old position even without a duration.
  // A new layout group leaves it nothing to animate from.
  if (state.value !== value) {
    state.value = value;
    if (state.keyboard) state.group++;
  }
  return {
    group: state.group,
    transition: () => (state.keyboard ? { duration: 0 } : SPRING),
    handlers: {
      onPointerDownCapture: () => void (state.keyboard = false),
      onKeyDownCapture: () => void (state.keyboard = true),
    },
  };
}
