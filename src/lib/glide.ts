const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export interface GlideOptions {
  duration?: number;
  instant?: boolean;
}

/** Glides an active indicator from its previous bounding box using WAAPI. */
export function glideIndicator(
  pill: HTMLElement,
  from: DOMRect | null,
  { duration = 200, instant = false }: GlideOptions = {},
): Animation | null {
  if (typeof pill.animate !== "function") return null;
  if (typeof pill.getAnimations === "function") {
    for (const running of pill.getAnimations()) running.cancel();
  }
  if (!from || instant || prefersReducedMotion()) return null;
  const to = pill.getBoundingClientRect();
  // Only horizontal travel animates, so layout shifts above the group never throw the pill.
  const shift = from.left + from.width / 2 - to.left - to.width / 2;
  const scale = to.width ? from.width / to.width : 1;
  if (!from.width || !to.width || Math.abs(shift) + Math.abs(from.width - to.width) < 0.5) {
    return null;
  }
  const timing: KeyframeAnimationOptions = { duration, easing: EASE };
  // Counter-scale horizontal radii and 1px outline while the pill stretches across uneven widths.
  if (Math.abs(scale - 1) > 0.01) {
    pill.animate(
      {
        "--pui-stretch": Array.from(
          { length: 9 },
          (_, i) => 1 / (scale + ((1 - scale) * i) / 8),
        ),
      } as PropertyIndexedKeyframes,
      timing,
    );
  }
  return pill.animate(
    { transform: [`translateX(${shift}px) scaleX(${scale})`, "none"] },
    timing,
  );
}

/** Framework-free indicator controller shared by React, Preact, and plain DOM bindings. */
export function createGlide(options: GlideOptions = {}) {
  let keyboard = false;
  let pill: HTMLElement | null = null;
  let from: DOMRect | null = null;

  return {
    press(event: { type: string }) {
      keyboard = event.type === "keydown";
    },
    ref(el: HTMLElement | null) {
      if (el) {
        glideIndicator(el, from, { ...options, instant: keyboard || options.instant });
        from = null;
      } else if (pill) {
        from = pill.getBoundingClientRect();
      }
      pill = el;
    },
    move(el: HTMLElement | null, relocate: () => void, instantOverride?: boolean) {
      if (!el) {
        relocate();
        return;
      }
      const prev = el.getBoundingClientRect();
      relocate();
      glideIndicator(el, prev, {
        ...options,
        instant: instantOverride ?? (keyboard || options.instant),
      });
    },
  };
}
