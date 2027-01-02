import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import * as UI from "../src/index.js";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it("formats locale, currency and ratios", () => {
  expect(UI.formatNumber(1234.5, "ro-RO")).toBe("1.234,5");
  expect(UI.formatCurrency(3, "EUR", "en-US")).toBe("€3.00");
  expect(UI.formatCurrency(54)).toContain("RON");
  expect(UI.formatPercent(0.125, "en-US")).toBe("12.5%");
});

it("restores a saved theme and persists theme selection via radiogroup", async () => {
  localStorage.setItem("pui-theme", "dark");
  const { container } = render(
    <UI.ThemeProvider>
      <UI.ThemeToggle />
    </UI.ThemeProvider>,
  );
  expect(container.firstElementChild?.getAttribute("data-theme")).toBe("dark");
  await userEvent.click(screen.getByRole("radio", { name: "System" }));
  expect(localStorage.getItem("pui-theme")).toBe("system");
  expect(container.firstElementChild?.getAttribute("data-theme")).toBe("system");
});

function Amount() {
  const [value, set] = useState(1000);
  return (
    <UI.NumberSliderInput
      label="Pay"
      value={value}
      onChange={set}
      min={0}
      step={0.5}
      max={2000}
      presets={[500]}
    />
  );
}

it("synchronizes range, presets, and localized edits", async () => {
  render(<Amount />);
  const field = screen.getByRole<HTMLInputElement>("textbox");
  const slider = screen.getByRole<HTMLInputElement>("slider");
  expect(field.value).toBe("1.000");
  fireEvent.change(slider, { target: { value: "1250" } });
  expect(field.value).toBe("1.250");
  expect(slider.getAttribute("aria-valuetext")).toBe("1.250");
  await userEvent.click(screen.getByText("500"));
  expect(slider.value).toBe("500");
  await userEvent.clear(field);
  await userEvent.type(field, "10,6{Enter}");
  expect(slider.value).toBe("10.5");
  expect(field.value).toBe("10,5");
});

it("clamps out-of-range edits and discards invalid text", async () => {
  render(<Amount />);
  const field = screen.getByRole<HTMLInputElement>("textbox");
  for (const s of ["9999", "abc"]) {
    await userEvent.clear(field);
    await userEvent.type(field, s);
    await userEvent.tab();
    expect(field.value).toBe("2.000");
  }
});

it("supports arrow navigation between native radios in SegmentedControl", async () => {
  const change = vi.fn();
  render(
    <UI.SegmentedControl
      label="Pay"
      value="net"
      options={[
        { label: "Net", value: "net" },
        { label: "Gross", value: "gross" },
      ]}
      onChange={change}
    />,
  );
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  expect(change).toHaveBeenCalledWith("gross");
});

it("shows exact amounts and shares on BreakdownBar keyboard inspection", async () => {
  render(
    <UI.BreakdownBar
      locale="en-US"
      items={[
        { label: "Tax", value: 25 },
        { label: "Net", value: 75 },
      ]}
    />,
  );
  const button = screen.getByRole("button", { name: /Tax 25 25%/ });
  await userEvent.tab();
  expect(button.getAttribute("aria-pressed")).toBe("true");
  await userEvent.keyboard("{Escape}");
  expect(button.getAttribute("aria-pressed")).toBe("false");
});

it("handles an empty breakdown", () => {
  render(<UI.BreakdownBar items={[{ label: "Net", value: 0 }]} />);
  screen.getByText("No positive amounts");
});

it("renders StatCard context, delta, and tone without nesting cards", () => {
  const { container } = render(
    <UI.StatCard label="Savings" value="€42" delta="+12%" context="Monthly" tone="positive" />,
  );
  screen.getByText("Monthly");
  screen.getByText("+12%");
  expect(screen.getByText("€42").dataset.puiTone).toBe("positive");
  expect(container.querySelector('[data-slot="card"]')).toBeNull();
});

it("supports shadcn-style compound Card slots and Button variants", () => {
  const { container } = render(
    <UI.Card>
      <UI.CardHeader>
        <UI.CardTitle>Summary</UI.CardTitle>
        <UI.CardDescription>Net breakdown</UI.CardDescription>
      </UI.CardHeader>
      <UI.CardContent>
        <UI.Button variant="primary" size="lg">
          Apply
        </UI.Button>
      </UI.CardContent>
    </UI.Card>,
  );
  screen.getByText("Summary");
  screen.getByText("Net breakdown");
  const btn = screen.getByRole("button", { name: "Apply" });
  expect(btn.dataset.variant).toBe("primary");
  expect(btn.dataset.size).toBe("lg");
  expect(container.querySelector('[data-slot="card-header"]')).not.toBeNull();
});

it("toggles Switch with aria-checked", async () => {
  function Demo() {
    const [on, setOn] = useState(false);
    return <UI.Switch label="Include meal vouchers" checked={on} onCheckedChange={setOn} />;
  }
  render(<Demo />);
  const toggle = screen.getByRole("switch", { name: "Include meal vouchers" });
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  await userEvent.click(toggle);
  expect(toggle.getAttribute("aria-checked")).toBe("true");
});

it("supports keyboard navigation across Tabs", async () => {
  render(
    <UI.Tabs defaultValue="a">
      <UI.TabsList label="Sections">
        <UI.TabsTrigger value="a">Monthly</UI.TabsTrigger>
        <UI.TabsTrigger value="b">Annual</UI.TabsTrigger>
      </UI.TabsList>
      <UI.TabsContent value="a">Monthly view</UI.TabsContent>
      <UI.TabsContent value="b">Annual view</UI.TabsContent>
    </UI.Tabs>,
  );
  screen.getByText("Monthly view");
  await userEvent.tab();
  await userEvent.keyboard("{ArrowRight}");
  screen.getByText("Annual view");
});

it("opens and dismisses Dialog on Escape", async () => {
  function Demo() {
    const [open, setOpen] = useState(true);
    return (
      <UI.Dialog open={open} onOpenChange={setOpen} title="Export breakdown">
        Ready to download.
      </UI.Dialog>
    );
  }
  render(<Demo />);
  screen.getByRole("dialog");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("swaps CodeBlock Copy button to Copied inline", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { clipboard: { writeText } });
  render(<UI.CodeBlock code="npm install github:pocroianu/ui" language="bash" />);
  await userEvent.click(screen.getByRole("button", { name: "Copy" }));
  expect(writeText).toHaveBeenCalledWith("npm install github:pocroianu/ui");
  screen.getByRole("button", { name: "Copied" });
});

it("renders AnimatedNumber formatted output", () => {
  render(
    <UI.AnimatedNumber
      value={10000}
      format={(n) => UI.formatCurrency(Math.round(n), "RON", "en-US", { maximumFractionDigits: 0 })}
    />,
  );
  expect(screen.getByText(/10,000/)).toBeTruthy();
});

it("dismisses contextual help Tooltip on Escape", async () => {
  render(<UI.Tooltip>Annual amount</UI.Tooltip>);
  await userEvent.tab();
  screen.getByRole("tooltip");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
});

it("updates live amounts and their units synchronously", () => {
  const { rerender, container } = render(<UI.AnimatedNumber instant value={100} />);
  rerender(<UI.AnimatedNumber instant value={250} format={(n) => n + " EUR"} />);
  expect(container.textContent).toBe("250 EUR");
  rerender(<UI.AnimatedNumber instant value={250} format={(n) => n + " RON"} />);
  expect(container.textContent).toBe("250 RON");
});

it("parses grouped amounts and alternate decimal keys without dropping punctuation", () => {
  for (const locale of ["ro-RO", "en-US", "fr-FR", "hi-IN", "ar-EG"]) {
    expect(UI.parseNumber(UI.formatNumber(-1234567.25, locale), locale)).toBe(-1234567.25);
  }
  expect(UI.parseNumber("12.5")).toBe(12.5);
  expect(UI.parseNumber("1.234")).toBe(1234);
  expect(UI.parseNumber("1,234", "en-US")).toBe(1234);
  for (const text of ["", "12oops3", "1,2,3", "1.2.3", "-", "4e5", "1.23,45"]) {
    expect(UI.parseNumber(text)).toBeNull();
  }
});

it("associates hints and validation errors with the amount", async () => {
  const change = vi.fn();
  render(
    <UI.NumberSliderInput
      min={0}
      max={100}
      value={40}
      label="Cost"
      hint="Per month"
      onChange={change}
      invalidMessage="Check the amount"
      showBounds
    />,
  );
  const input = screen.getByRole<HTMLInputElement>("textbox");
  await userEvent.type(input, "oops");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const ids = input.getAttribute("aria-describedby")!.split(" ");
  expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
    "Per month",
    "Check the amount",
  ]);
  await userEvent.keyboard("{Escape}{Tab}");
  expect(input.value).toBe("40");
  expect(change).not.toHaveBeenCalled();
});

it("supports zero baselines, signed changes and clearing a comparison", async () => {
  const change = vi.fn();
  const props = { value: -20, label: "Balance", onBaselineChange: change, locale: "en-US" };
  const view = render(<UI.ResultComparison {...props} baseline={0} />);
  expect(screen.getByText("0")).toBeTruthy();
  expect(screen.getAllByText("-20")).toHaveLength(2);
  await userEvent.click(screen.getByText("Clear comparison"));
  expect(change).toHaveBeenCalledWith(null);
  view.rerender(<UI.ResultComparison {...props} baseline={null} />);
  await userEvent.click(screen.getByText("Pin result"));
  expect(change).toHaveBeenCalledWith(-20);
});

it("renders ResultChange with rounded deltas, tone, and zero-percent omission", () => {
  const { rerender } = render(
    <UI.ResultChange
      value={5850.4}
      baseline={5200.4}
      better="higher"
      locale="en-US"
      against="vs. standard"
      fade
    />,
  );
  const receipt = screen.getByText(/vs\. standard/).closest('[data-slot="result-change"]')!;
  expect(receipt.hasAttribute("data-fade")).toBe(true);
  const delta = receipt.querySelector<HTMLElement>(".pui-result-delta")!;
  expect(delta.textContent).toBe("+650 (+12.5%)");
  expect(delta.dataset.puiTone).toBe("positive");

  rerender(
    <UI.ResultChange
      value={100000}
      baseline={99998}
      better="lower"
      locale="en-US"
      against="vs. base"
    />,
  );
  expect(screen.getByText("+2").dataset.puiTone).toBe("destructive");
  expect(screen.queryByText(/0%/)).toBeNull();

  rerender(
    <UI.ResultChange
      value={5850.2}
      baseline={5850.4}
      against="vs. base"
      neutral="No change"
    />,
  );
  screen.getByText("No change");
});

it("restores focus to the opener when Dialog closes on Escape", async () => {
  function Demo() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open modal
        </button>
        <UI.Dialog open={open} onOpenChange={setOpen} title="Details">
          Modal content.
        </UI.Dialog>
      </>
    );
  }
  render(<Demo />);
  const opener = screen.getByRole("button", { name: "Open modal" });
  opener.focus();
  await userEvent.click(opener);
  const dialog = screen.getByRole("dialog");
  expect(dialog.contains(document.activeElement)).toBe(true);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(document.activeElement).toBe(opener);
});
