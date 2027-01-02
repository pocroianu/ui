// Behavior for the shared markup when a page has no UI runtime.
// Every binding returns dispose() and leaves the markup in place.

import { createGlide } from "../lib/glide.js";
import { changeTone, compareValues, formatChange, type Better } from "../utils/compare.js";
import { formatNumber, formatPercent, parseNumber } from "../utils/format.js";

type Listener = () => void;

function listen<K extends keyof HTMLElementEventMap>(
  cleanups: Listener[],
  el: HTMLElement,
  type: K,
  fn: (event: HTMLElementEventMap[K]) => void,
  capture = false,
) {
  el.addEventListener(type, fn, capture);
  cleanups.push(() => el.removeEventListener(type, fn, capture));
}

const run = (cleanups: Listener[]) => () => cleanups.splice(0).forEach((fn) => fn());

// One tab stop per group. Arrow keys move focus and select.
function roving(
  cleanups: Listener[],
  buttons: HTMLElement[],
  activate: (index: number, viaKeyboard: boolean) => void,
) {
  buttons.forEach((button, i) => {
    listen(cleanups, button, "click", (e) => activate(i, e.detail === 0));
    listen(cleanups, button, "keydown", (e) => {
      const last = buttons.length - 1;
      const target: Record<string, number> = {
        ArrowLeft: i ? i - 1 : last,
        ArrowUp: i ? i - 1 : last,
        ArrowRight: i < last ? i + 1 : 0,
        ArrowDown: i < last ? i + 1 : 0,
        Home: 0,
        End: last,
      };
      if (!(e.key in target)) return;
      e.preventDefault();
      activate(target[e.key], true);
      buttons[target[e.key]].focus();
    });
  });
}

export type ThemeMode = "light" | "dark" | "system";
const isTheme = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark" || value === "system";

/** Buttons need role="radio" and data-mode="light", "dark" or "system". */
export function bindTheme(
  root: HTMLElement,
  { storageKey, defaultTheme = "system" }: { storageKey: string; defaultTheme?: ThemeMode },
) {
  const cleanups: Listener[] = [];
  const buttons = Array.from(root.querySelectorAll<HTMLElement>("[data-mode]"));
  const glide = createGlide();
  function set(mode: ThemeMode, instant = true) {
    root.dataset.theme = mode;
    for (const button of buttons) {
      const active = button.dataset.mode === mode;
      button.setAttribute("aria-checked", String(active));
      button.dataset.active = String(active);
      button.tabIndex = active ? 0 : -1;
      const pill = active
        ? button.parentElement?.querySelector<HTMLElement>(".pui-theme-pill") ?? null
        : null;
      if (pill) glide.move(pill, () => button.prepend(pill), instant);
    }
  }
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Storage unavailable
  }
  set(isTheme(saved) ? saved : defaultTheme, true);
  roving(cleanups, buttons, (i, viaKeyboard) => {
    const mode = buttons[i].dataset.mode;
    if (!isTheme(mode)) return;
    set(mode, viaKeyboard);
    try {
      localStorage.setItem(storageKey, mode);
    } catch {
      // Storage unavailable
    }
  });
  return { set: (mode: ThemeMode) => set(mode, true), dispose: run(cleanups) };
}

/** Tabs name their panels with aria-controls. select() takes a tab id and does not notify. */
export function bindTabs(list: HTMLElement, onChange: (tabId: string) => void) {
  const cleanups: Listener[] = [];
  const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
  const glide = createGlide();
  function select(tabId: string, instant = true) {
    for (const tab of tabs) {
      const active = tab.id === tabId;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      tab.dataset.state = active ? "active" : "inactive";
      const panel = document.getElementById(tab.getAttribute("aria-controls") ?? "");
      if (panel) panel.hidden = !active;
      const indicator = active
        ? list.querySelector<HTMLElement>(".pui-tab-indicator")
        : null;
      if (indicator) glide.move(indicator, () => tab.prepend(indicator), instant);
    }
  }
  roving(cleanups, tabs, (i, viaKeyboard) => {
    select(tabs[i].id, viaKeyboard);
    onChange(tabs[i].id);
  });
  return { select: (tabId: string) => select(tabId, true), dispose: run(cleanups) };
}

/** A .pui-segments group of native radio inputs. */
export function bindSegments(
  group: HTMLElement,
  onChange: (value: string, input: HTMLInputElement) => void,
) {
  const cleanups: Listener[] = [];
  const glide = createGlide();
  listen(cleanups, group, "pointerdown", (e) => glide.press(e), true);
  listen(cleanups, group, "keydown", (e) => glide.press(e), true);
  listen(cleanups, group, "change", (e) => {
    const input = e.target as HTMLInputElement;
    for (const option of group.querySelectorAll("input"))
      option.parentElement!.dataset.active = String(option.checked);
    const pill = group.querySelector<HTMLElement>(".pui-segment-pill");
    if (pill) glide.move(pill, () => input.after(pill));
    onChange(input.value, input);
  });
  return { dispose: run(cleanups) };
}

export interface BindSliderOptions {
  locale?: string;
  prefix?: string;
  suffix?: string;
  onChange?: (value: number) => void;
}

/** Wires a .pui-slider-field range input, optional formatted text input, and preset chips. */
export function bindSlider(root: HTMLElement, options: BindSliderOptions = {}) {
  const { locale = "ro-RO", prefix, suffix, onChange } = options;
  const cleanups: Listener[] = [];
  const range = root.querySelector<HTMLInputElement>('input[type="range"]');
  if (!range) throw new Error("bindSlider requires an input[type=range]");
  const wrap = root.querySelector<HTMLElement>(".pui-range-wrap") ?? range;
  const field = root.querySelector<HTMLInputElement>('input:not([type="range"])');
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>(".pui-chip"));

  const min = Number(range.min || 0);
  const max = Number(range.max || 100);
  const step = Number(range.step || 1);
  const fmt = (n: number) => formatNumber(n, locale, { maximumFractionDigits: 20 });
  const describe = (n: number) => [prefix, fmt(n), suffix].filter(Boolean).join(" ");
  const decimal =
    new Intl.NumberFormat(locale).formatToParts(1.1).find((p) => p.type === "decimal")?.value ??
    ".";

  let current = min;
  function clamp(n: number): number {
    if (!Number.isFinite(n)) return current;
    const ticks = Math.min(
      Math.floor((max - min) / step + 1e-10),
      Math.max(0, Math.round((n - min) / step)),
    );
    return Number((min + ticks * step).toPrecision(15));
  }

  current = clamp(Number(range.value));
  let editing = false;

  function render() {
    range!.value = String(current);
    const ratio = max > min ? Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100)) : 0;
    wrap.style.setProperty("--pui-progress", `${ratio}%`);
    range!.setAttribute("aria-valuetext", describe(current));
    if (field && !editing) {
      field.value = fmt(current);
      field.removeAttribute("aria-invalid");
    }
    for (const chip of chips) {
      const raw = chip.dataset.value ?? chip.textContent ?? "";
      const parsed = chip.dataset.value !== undefined ? Number(raw) : parseNumber(raw, locale);
      chip.setAttribute("aria-pressed", String(parsed === current));
    }
  }

  function set(next: number, notify = false) {
    const clamped = clamp(next);
    const changed = clamped !== current;
    current = clamped;
    render();
    if (notify && changed) onChange?.(current);
  }

  listen(cleanups, range, "input", () => set(range.valueAsNumber, true));
  listen(cleanups, range, "change", () => set(range.valueAsNumber, true));

  if (field) {
    listen(cleanups, field, "focus", () => {
      editing = true;
      field.value = String(current).replace(".", decimal);
      field.select();
    });
    listen(cleanups, field, "input", () => {
      const parsed = parseNumber(field.value, locale);
      if (field.value.trim() && parsed === null) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    });
    listen(cleanups, field, "blur", () => {
      const parsed = parseNumber(field.value, locale);
      editing = false;
      if (parsed !== null) set(parsed, true);
      else render();
    });
    listen(cleanups, field, "keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter") {
        e.preventDefault();
        field.blur();
      } else if (e.key === "Escape") {
        editing = false;
        render();
      }
    });
  }

  for (const chip of chips) {
    listen(cleanups, chip, "click", () => {
      const raw = chip.dataset.value ?? chip.textContent ?? "";
      const parsed = chip.dataset.value !== undefined ? Number(raw) : parseNumber(raw, locale);
      if (parsed !== null && Number.isFinite(parsed)) set(parsed, true);
    });
  }

  render();
  return {
    set: (value: number) => set(value, false),
    value: () => current,
    dispose: run(cleanups),
  };
}

export interface SetResultChangeOptions {
  value: number;
  baseline: number;
  against: string;
  formatDelta?: (delta: number) => string;
  round?: (value: number) => number;
  locale?: string;
  better?: Better;
  showPercent?: boolean;
  fade?: boolean;
  neutral?: string;
}

/** Updates a change receipt element inside .pui-result-context. */
export function setResultChange(el: HTMLElement, options: SetResultChangeOptions) {
  const {
    value,
    baseline,
    against,
    formatDelta,
    round = Math.round,
    locale = "ro-RO",
    better,
    showPercent = true,
    fade = false,
    neutral,
  } = options;
  el.classList.add("pui-result-change", "pui-nums");
  if (fade) el.setAttribute("data-fade", "");
  else el.removeAttribute("data-fade");

  const { delta, ratio } = compareValues(round(value), round(baseline));
  if (delta === 0) {
    el.textContent = neutral ?? against;
    return;
  }
  const signed = formatDelta ? formatDelta(delta) : formatChange(delta, locale);
  const pct =
    showPercent && ratio !== null && Math.round(Math.abs(ratio) * 1000) > 0
      ? formatPercent(ratio, locale, { maximumFractionDigits: 1, signDisplay: "exceptZero" })
      : null;
  const strong = document.createElement("strong");
  strong.className = "pui-result-delta";
  strong.dataset.puiTone = changeTone(delta, better);
  strong.textContent = pct ? `${signed} (${pct})` : signed;
  el.replaceChildren(strong, document.createTextNode(" " + against));
}

/** Shows help on hover and focus. Connect them with aria-describedby in the markup. */
export function bindTooltip(trigger: HTMLElement, tip: HTMLElement) {
  const cleanups: Listener[] = [];
  const show = () => void (tip.hidden = false);
  const hide = () => void (tip.hidden = true);
  listen(cleanups, trigger, "mouseenter", show);
  listen(cleanups, trigger, "focus", show);
  listen(cleanups, trigger, "mouseleave", hide);
  listen(cleanups, trigger, "blur", hide);
  listen(cleanups, trigger, "keydown", (e) => {
    if (e.key === "Escape") hide();
  });
  return { dispose: run(cleanups) };
}

export interface BreakdownItem {
  value: string;
  share: string;
  /** Relative segment width. The caller decides how to round it. */
  weight: number;
}

/** A .pui-chart breakdown with one legend button and one track segment per item. */
export function bindBreakdown(chart: HTMLElement) {
  const cleanups: Listener[] = [];
  const legends = Array.from(chart.querySelectorAll<HTMLElement>(".pui-legend"));
  const bars = Array.from(chart.querySelectorAll<HTMLElement>(".pui-track-segment"));
  const put = (root: Element, selector: string, text: string) => {
    const el = root.querySelector(selector);
    if (el) el.textContent = text;
  };
  let active: number | null = null;
  let activeAtPress: number | null = null;
  let total = { label: "Total", value: "", share: "100%" };
  let items: readonly BreakdownItem[] = [];
  function highlight(index: number | null) {
    active = index;
    const item = index === null ? undefined : items[index];
    const name =
      index === null ? undefined : legends[index]?.querySelector(".pui-legend-name")?.textContent;
    put(chart, ".pui-readout-name", (item && name) || total.label);
    put(chart, ".pui-readout-figures strong", item?.value ?? total.value);
    put(chart, ".pui-readout-share", item?.share ?? total.share);
    legends.forEach((legend, i) => {
      legend.dataset.active = String(i === index);
      legend.setAttribute("aria-pressed", String(i === index));
      if (bars[i]) bars[i].style.opacity = index === null || i === index ? "1" : "0.28";
    });
  }
  listen(cleanups, chart, "mouseleave", () => highlight(null));
  legends.forEach((legend, i) => {
    listen(cleanups, legend, "focus", () => highlight(i));
    listen(cleanups, legend, "mouseenter", () => highlight(i));
    if (bars[i]) listen(cleanups, bars[i], "mouseenter", () => highlight(i));
    listen(cleanups, legend, "blur", () => highlight(null));
    // A tap also sends hover and focus, so toggle from the state before the press.
    listen(cleanups, legend, "pointerdown", () => void (activeAtPress = active));
    listen(cleanups, legend, "click", (e) =>
      highlight((e.detail ? activeAtPress : active) === i ? null : i),
    );
    listen(cleanups, legend, "keydown", (e) => {
      if (e.key === "Escape") highlight(null);
    });
  });
  function update(next: {
    total: { label?: string; value: string; share?: string };
    items: readonly BreakdownItem[];
  }) {
    total = { label: "Total", share: "100%", ...next.total };
    items = next.items;
    items.forEach((item, i) => {
      put(legends[i], "strong", item.value);
      put(legends[i], ".pui-legend-share", item.share);
      if (bars[i]) bars[i].style.flex = String(item.weight);
    });
    highlight(active);
  }
  return { update, dispose: run(cleanups) };
}

/** Sets a .pui-meter fill. percent runs from 0 to 100. */
export function setMeter(meter: HTMLElement, percent: number) {
  const value = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  meter.style.setProperty("--pui-value", String(value));
}
