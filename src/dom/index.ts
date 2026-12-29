// Behavior for the shared markup when a page has no UI runtime.
// Every binding returns dispose() and leaves the markup in place.

type Listener = () => void;

function listen<K extends keyof HTMLElementEventMap>(
  cleanups: Listener[],
  el: HTMLElement,
  type: K,
  fn: (event: HTMLElementEventMap[K]) => void,
) {
  el.addEventListener(type, fn);
  cleanups.push(() => el.removeEventListener(type, fn));
}

const run = (cleanups: Listener[]) => () => cleanups.splice(0).forEach((fn) => fn());

// One tab stop per group. Arrow keys move focus and select.
function roving(cleanups: Listener[], buttons: HTMLElement[], activate: (index: number) => void) {
  buttons.forEach((button, i) => {
    listen(cleanups, button, "click", () => activate(i));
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
      activate(target[e.key]);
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
  function set(mode: ThemeMode) {
    root.dataset.theme = mode;
    for (const button of buttons) {
      const active = button.dataset.mode === mode;
      button.setAttribute("aria-checked", String(active));
      button.dataset.active = String(active);
      button.tabIndex = active ? 0 : -1;
      const pill = active && button.parentElement?.querySelector(".pui-theme-pill");
      if (pill) button.prepend(pill);
    }
  }
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Storage unavailable
  }
  set(isTheme(saved) ? saved : defaultTheme);
  roving(cleanups, buttons, (i) => {
    const mode = buttons[i].dataset.mode;
    if (!isTheme(mode)) return;
    set(mode);
    try {
      localStorage.setItem(storageKey, mode);
    } catch {
      // Storage unavailable
    }
  });
  return { set, dispose: run(cleanups) };
}

/** Tabs name their panels with aria-controls. select() takes a tab id and does not notify. */
export function bindTabs(list: HTMLElement, onChange: (tabId: string) => void) {
  const cleanups: Listener[] = [];
  const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
  function select(tabId: string) {
    for (const tab of tabs) {
      const active = tab.id === tabId;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      tab.dataset.state = active ? "active" : "inactive";
      const panel = document.getElementById(tab.getAttribute("aria-controls") ?? "");
      if (panel) panel.hidden = !active;
      const indicator = active && list.querySelector(".pui-tab-indicator");
      if (indicator) tab.prepend(indicator);
    }
  }
  roving(cleanups, tabs, (i) => {
    select(tabs[i].id);
    onChange(tabs[i].id);
  });
  return { select, dispose: run(cleanups) };
}

/** A .pui-segments group of native radio inputs. */
export function bindSegments(
  group: HTMLElement,
  onChange: (value: string, input: HTMLInputElement) => void,
) {
  const cleanups: Listener[] = [];
  listen(cleanups, group, "change", (e) => {
    const input = e.target as HTMLInputElement;
    for (const option of group.querySelectorAll("input"))
      option.parentElement!.dataset.active = String(option.checked);
    const pill = group.querySelector(".pui-segment-pill");
    if (pill) input.after(pill);
    onChange(input.value, input);
  });
  return { dispose: run(cleanups) };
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
