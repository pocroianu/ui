import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  bindBreakdown,
  bindSegments,
  bindTabs,
  bindTheme,
  bindTooltip,
  setMeter,
} from "../src/dom/index.js";

const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const press = (el: HTMLElement, key: string) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

beforeEach(() => localStorage.clear());
afterEach(() => (document.body.innerHTML = ""));

it("restores, changes and stores the theme with one tab stop", () => {
  localStorage.setItem("t", "dark");
  document.body.innerHTML = `<div id="root"><div role="radiogroup">${["light", "dark", "system"]
    .map((mode) => `<button role="radio" data-mode="${mode}"></button>`)
    .join("")}</div></div>`;
  const theme = bindTheme($("#root"), { storageKey: "t" });
  const checked = () => $('[aria-checked="true"]').dataset.mode;
  expect($("#root").dataset.theme).toBe("dark");
  press($('[data-mode="dark"]'), "ArrowRight");
  expect(checked()).toBe("system");
  expect(document.activeElement).toBe($('[data-mode="system"]'));
  expect(localStorage.getItem("t")).toBe("system");
  press($('[data-mode="system"]'), "ArrowRight");
  expect(checked()).toBe("light");
  expect(document.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  theme.dispose();
  $('[data-mode="dark"]').click();
  expect(checked()).toBe("light");
});

it("ignores an unknown saved theme", () => {
  localStorage.setItem("t", "neon");
  document.body.innerHTML = `<div id="root"></div>`;
  bindTheme($("#root"), { storageKey: "t" });
  expect($("#root").dataset.theme).toBe("system");
});

it("switches tabs and panels", () => {
  document.body.innerHTML = `<div role="tablist"><button role="tab" id="a" aria-controls="pa"></button><button role="tab" id="b" aria-controls="pb"></button></div><div id="pa"></div><div id="pb" hidden></div>`;
  const change = vi.fn();
  const tabs = bindTabs($('[role="tablist"]'), change);
  tabs.select("a");
  expect(change).not.toHaveBeenCalled();
  press($("#a"), "ArrowLeft");
  expect(change).toHaveBeenCalledWith("b");
  expect($("#pa").hidden).toBe(true);
  expect($("#pb").hidden).toBe(false);
  expect($("#b").getAttribute("aria-selected")).toBe("true");
});

it("reports segment changes", () => {
  document.body.innerHTML = `<div id="g"><label><input type="radio" name="x" value="1" checked><i class="pui-segment-pill"></i></label><label><input type="radio" name="x" value="2"></label></div>`;
  const change = vi.fn();
  bindSegments($("#g"), change);
  $('[value="2"]').click();
  expect(change.mock.calls[0][0]).toBe("2");
  expect($('[value="2"]').parentElement!.dataset.active).toBe("true");
  expect($('[value="2"]').parentElement!.querySelector(".pui-segment-pill")).not.toBeNull();
});

it("shows help on focus and hides it on Escape", () => {
  document.body.innerHTML = `<button></button><span id="tip" hidden></span>`;
  bindTooltip($("button"), $("#tip"));
  $("button").focus();
  expect($("#tip").hidden).toBe(false);
  press($("button"), "Escape");
  expect($("#tip").hidden).toBe(true);
});

it("inspects breakdown items and keeps the selection through updates", () => {
  const item = (name: string) =>
    `<button class="pui-legend"><span class="pui-legend-name">${name}</span><strong></strong><span class="pui-legend-share"></span></button>`;
  document.body.innerHTML = `<div class="pui-chart"><span class="pui-readout-name"></span><span class="pui-readout-figures"><strong></strong><span class="pui-readout-share"></span></span><i class="pui-track-segment"></i><i class="pui-track-segment"></i>${item("Net")}${item("Tax")}</div>`;
  const chart = bindBreakdown($(".pui-chart"));
  const update = (net: string) =>
    chart.update({
      total: { value: "100" },
      items: [
        { value: net, share: "60%", weight: 60 },
        { value: "40", share: "40%", weight: 40 },
      ],
    });
  update("60");
  expect($(".pui-readout-name").textContent).toBe("Total");
  expect($(".pui-readout-figures strong").textContent).toBe("100");
  $(".pui-legend").focus();
  update("61");
  expect($(".pui-readout-name").textContent).toBe("Net");
  expect($(".pui-readout-figures strong").textContent).toBe("61");
  expect($(".pui-legend").getAttribute("aria-pressed")).toBe("true");
  press($(".pui-legend"), "Escape");
  expect($(".pui-readout-name").textContent).toBe("Total");
});

it("keeps a tapped slice selected until the next tap", () => {
  document.body.innerHTML = `<div class="pui-chart"><span class="pui-readout-name"></span>
    <button class="pui-legend"><span class="pui-legend-name">Net</span></button></div>`;
  const chart = bindBreakdown($(".pui-chart"));
  chart.update({ total: { value: "100" }, items: [{ value: "60", share: "60%", weight: 60 }] });
  const legend = $(".pui-legend");
  // Browsers send hover and focus between the press and its click.
  const tap = () => {
    legend.dispatchEvent(new Event("pointerdown"));
    legend.dispatchEvent(new MouseEvent("mouseenter"));
    legend.focus();
    legend.dispatchEvent(new MouseEvent("click", { detail: 1 }));
  };
  tap();
  expect(legend.getAttribute("aria-pressed")).toBe("true");
  tap();
  expect(legend.getAttribute("aria-pressed")).toBe("false");
  chart.dispose();
});

it("bounds meter values", () => {
  const meter = document.createElement("div");
  for (const [input, value] of [
    [140, "100"],
    [-4, "0"],
    [NaN, "0"],
    [41.5, "41.5"],
  ] as const) {
    setMeter(meter, input);
    expect(meter.style.getPropertyValue("--pui-value")).toBe(value);
  }
});
