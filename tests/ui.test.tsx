import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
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
it("restores a saved theme and persists system preference", async () => {
  localStorage.setItem("pui-theme", "dark");
  const { container } = render(
    <UI.ThemeProvider>
      <UI.ThemeToggle />
    </UI.ThemeProvider>,
  );
  expect(container.firstElementChild?.getAttribute("data-theme")).toBe("dark");
  await userEvent.selectOptions(screen.getByRole("combobox"), "system");
  expect(localStorage.getItem("pui-theme")).toBe("system");
  expect(container.firstElementChild?.getAttribute("data-theme")).toBe(
    "system",
  );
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
it("supports arrow navigation between native radios", async () => {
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
it("shows exact amounts and shares on keyboard inspection", async () => {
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
it("renders stat context and tone", () => {
  render(
    <UI.StatCard
      label="Savings"
      value="€42"
      context="Monthly"
      tone="positive"
    />,
  );
  screen.getByText("Monthly");
  expect(screen.getByText("€42").dataset.puiTone).toBe("positive");
});
it("dismisses contextual help on Escape", async () => {
  render(<UI.Tooltip>Annual amount</UI.Tooltip>);
  await userEvent.tab();
  screen.getByRole("tooltip");
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).toBeNull();
});
