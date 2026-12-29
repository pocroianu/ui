import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import * as UI from "../src/index.js";
import {
  areaPath,
  columnPath,
  linePath,
  linearScale,
  nearestIndex,
  niceTicks,
} from "../src/utils/chart.js";

afterEach(cleanup);
const texts = (els: Iterable<Element>) => Array.from(els, (el) => el.textContent);

describe("chart geometry", () => {
  it("covers the data with round ticks", () => {
    expect(niceTicks(0, 100)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(-12, 30)).toEqual([-20, 0, 20, 40]);
    expect(niceTicks(0, 0.3)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(niceTicks(0, 0)[0]).toBe(0);
    expect(niceTicks(5, 5)[0]).toBe(0);
    expect(niceTicks(NaN, 5)).toEqual([]);
    for (const [min, max] of [
      [3, 87],
      [-9999, -4],
      [0.001, 0.0042],
      [1234, 987654],
    ]) {
      const ticks = niceTicks(min, max);
      expect(ticks[0]).toBeLessThanOrEqual(min);
      expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
      expect(ticks.length).toBeLessThanOrEqual(7);
    }
  });

  it("maps values, breaks at gaps and finds the nearest category", () => {
    expect(linearScale([0, 10], [100, 0])(2.5)).toBe(75);
    expect(linearScale([4, 4], [9, 0])(4)).toBe(9);
    const points = [{ x: 0, y: 1 }, null, { x: 2, y: 3 }];
    expect(linePath(points)).toBe("M0 1M2 3");
    expect(linePath(points, true)).toBe("M0 1L2 3");
    expect(areaPath([{ x: 0, y: 1 }, { x: 2, y: 3 }, null], 9)).toBe("M0 1L2 3L2 9L0 9Z");
    expect(columnPath(0, 10, 10, 8)).not.toContain("NaN");
    expect(nearestIndex(26, 0, 10, 5)).toBe(3);
    expect(nearestIndex(-50, 0, 10, 5)).toBe(0);
    expect(nearestIndex(500, 0, 10, 5)).toBe(4);
    expect(nearestIndex(5, 0, 0, 1)).toBe(0);
    expect(nearestIndex(5, 0, 10, 0)).toBe(-1);
  });
});

describe("charts", () => {
  const props = {
    label: "Pay by year",
    labels: ["2022", "2023", "2024"],
    locale: "en-US",
    series: [
      { label: "Pay", values: [1000, null, 3000] },
      { label: "Average", values: [900, 1500, 2000], dashed: true },
    ],
  };

  it("reads every year from the keyboard, including missing values", async () => {
    render(<UI.LineChart {...props} />);
    const chart = screen.getByRole("slider", { name: "Pay by year" });
    expect(chart.getAttribute("aria-valuetext")).toBe("2024: Pay 3,000, Average 2,000");
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(chart.getAttribute("aria-valuetext")).toBe("2023: Pay —, Average 1,500");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(chart.getAttribute("aria-valuenow")).toBe("1");
    await userEvent.keyboard("{End}{ArrowRight}");
    expect(chart.getAttribute("aria-valuenow")).toBe("3");
  });

  it("breaks lines at gaps unless asked to span them", () => {
    const { container, rerender } = render(<UI.LineChart {...props} />);
    const path = () => container.querySelector(".pui-line")!.getAttribute("d")!;
    expect(path().match(/M/g)).toHaveLength(2);
    rerender(<UI.LineChart {...props} spanGaps />);
    expect(path().match(/M/g)).toHaveLength(1);
  });

  it("offers the exact values and the reference in a table", () => {
    const { container, rerender } = render(
      <UI.BarChart {...props} reference={{ label: "Target", value: 2500 }} />,
    );
    const rows = container.querySelectorAll("tbody tr");
    expect(texts(rows[1].children)).toEqual(["2023", "—", "1,500", "2,500"]);
    expect(container.querySelectorAll(".pui-reference")).toHaveLength(1);
    rerender(<UI.BarChart {...props} tableLabel={false} />);
    expect(container.querySelector("table")).toBeNull();
  });

  it("stacks positive and negative bars from zero", () => {
    const { container } = render(
      <UI.BarChart
        stacked
        label="Flow"
        labels={["Jan"]}
        locale="en-US"
        series={[
          { label: "In", values: [60] },
          { label: "Bonus", values: [40] },
          { label: "Out", values: [-50] },
        ]}
      />,
    );
    const bars = Array.from(container.querySelectorAll("svg path"), (p) => p.getAttribute("d")!);
    expect(bars).toHaveLength(3);
    const base = bars.map((d) => Number(d.match(/^M\S+ (\S+?)V/)![1]));
    expect(base[0]).toBe(base[2]);
    expect(base[1]).toBeLessThan(base[0]);
    expect(texts(container.querySelectorAll(".pui-tick"))).toEqual([
      "-50",
      "0",
      "50",
      "100",
      "Jan",
    ]);
  });

  it("handles a single period and no data", () => {
    const { rerender, container } = render(
      <UI.LineChart label="One" labels={["2024"]} series={[{ label: "Pay", values: [5] }]} />,
    );
    expect(container.innerHTML).not.toContain("NaN");
    expect(container.querySelectorAll("circle")).toHaveLength(1);
    rerender(<UI.LineChart label="One" labels={[]} series={[]} emptyLabel="Add a year" />);
    screen.getByText("Add a year");
  });
});

describe("DataTable", () => {
  const rows = [
    { name: "Bo", pay: 20 },
    { name: "Ana", pay: null },
    { name: "Cy", pay: 100 },
  ];
  const table = (
    <UI.DataTable
      label="Pay"
      rows={rows}
      getRowKey={(r) => r.name}
      columns={[
        {
          key: "name",
          header: "Name",
          rowHeader: true,
          cell: (r) => r.name,
          sort: (r) => r.name,
          footer: "Total",
        },
        {
          key: "pay",
          header: "Pay",
          align: "end",
          cell: (r) => r.pay ?? "—",
          sort: (r) => r.pay,
          footer: 120,
        },
      ]}
    />
  );
  const names = () => texts(screen.getAllByRole("rowheader")).slice(0, 3);

  it("sorts both ways, keeps missing values last and leaves the data alone", async () => {
    render(table);
    screen.getByRole("table", { name: "Pay" });
    expect(names()).toEqual(["Bo", "Ana", "Cy"]);
    const pay = screen.getByRole("button", { name: "Pay" });
    await userEvent.click(pay);
    expect(names()).toEqual(["Bo", "Cy", "Ana"]);
    expect(pay.parentElement!.getAttribute("aria-sort")).toBe("ascending");
    await userEvent.click(pay);
    expect(names()).toEqual(["Cy", "Bo", "Ana"]);
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(names()).toEqual(["Ana", "Bo", "Cy"]);
    expect(pay.parentElement!.hasAttribute("aria-sort")).toBe(false);
    expect(rows.map((r) => r.name)).toEqual(["Bo", "Ana", "Cy"]);
  });

  it("labels cells for stacked rows and shows an empty state", () => {
    const { rerender } = render(table);
    expect(screen.getAllByRole("cell")[0].dataset.label).toBe("Pay");
    rerender(
      <UI.DataTable
        label="Pay"
        rows={[]}
        getRowKey={() => 0}
        columns={[{ key: "a", header: "A", cell: () => null }]}
        empty="Nothing saved"
      />,
    );
    screen.getByText("Nothing saved");
  });

  it("makes scrolling tables reachable from the keyboard", () => {
    render(
      <UI.DataTable
        layout="scroll"
        label="Wide"
        rows={[1]}
        getRowKey={(n) => n}
        columns={[{ key: "a", header: "A", cell: (n) => n }]}
      />,
    );
    expect(screen.getByRole("region", { name: "Wide" }).tabIndex).toBe(0);
  });
});

describe("comparisons", () => {
  it("describes changes without inventing a ratio from zero", () => {
    expect(UI.compareValues(12, 10)).toEqual({ delta: 2, ratio: 0.2 });
    expect(UI.compareValues(-5, -10)).toEqual({ delta: 5, ratio: 0.5 });
    expect(UI.compareValues(3, 0).ratio).toBeNull();
    expect(UI.changeTone(-1, "lower")).toBe("positive");
    expect(UI.changeTone(-1, "higher")).toBe("destructive");
    expect(UI.changeTone(-1)).toBe("default");
  });

  function Offers() {
    const [baseline, setBaseline] = useState("a");
    return (
      <UI.ScenarioComparison
        label="Offers"
        locale="en-US"
        baselineId={baseline}
        onBaselineChange={setBaseline}
        metrics={[
          {
            key: "net",
            label: "Net",
            better: "higher",
            showPercent: true,
            options: { maximumFractionDigits: 0 },
          },
          { key: "change", label: "Change", signed: true, better: "higher" },
        ]}
        scenarios={[
          { id: "a", label: "Now", values: { net: 100 } },
          { id: "b", label: "Offer", values: { net: 150, change: 50 } },
          { id: "c", label: "Same", values: { net: 100.2, change: 0 } },
        ]}
      />
    );
  }
  const cells = () => texts(screen.getAllByRole("cell"));

  it("compares every scenario to the chosen baseline", async () => {
    render(<Offers />);
    expect(cells()).toEqual(["100", "150+50 (+50%)", "1000", "—", "+50", "0"]);
    expect(screen.getByText("+50 (+50%)").dataset.puiTone).toBe("positive");
    expect(screen.getAllByText("0")[0].dataset.puiTone).toBe("default");
    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Compare against" }),
      "Offer",
    );
    expect(cells()[0]).toBe("100-50 (-33.3%)");
    expect(cells()[1]).toBe("150");
  });

  it("adds direction and percent to a pinned result", () => {
    render(
      <UI.ResultComparison
        label="Cost"
        value={90}
        baseline={100}
        onBaselineChange={() => {}}
        locale="en-US"
        better="lower"
        showPercent
      />,
    );
    expect(screen.getByText("-10 (-10%)").dataset.puiTone).toBe("positive");
  });
});

describe("form fields", () => {
  it("connects labels, units, hints and errors", async () => {
    const change = vi.fn();
    const { rerender } = render(
      <UI.TextField
        label="Rent"
        hint="Per month"
        suffix="RON"
        value=""
        onChange={change}
        aria-describedby="more"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Rent" });
    await userEvent.type(input, "7");
    expect(change).toHaveBeenCalledWith("7");
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    rerender(
      <UI.TextField label="Rent" suffix="RON" value="" onChange={change} error="Required" />,
    );
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const described = input.getAttribute("aria-describedby")!.split(" ");
    expect(described.map((id) => document.getElementById(id)!.textContent)).toEqual([
      "RON",
      "Required",
    ]);
    expect(screen.getByRole("status").textContent).toBe("Required");
  });

  it("returns typed select values", async () => {
    const change = vi.fn();
    render(
      <UI.SelectField
        label="Year"
        hideLabel
        value={2024}
        onChange={change}
        options={[2024, 2025].map((value) => ({ value, label: "FY " + value }))}
      />,
    );
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Year" }), "FY 2025");
    expect(change).toHaveBeenCalledWith(2025);
  });

  it("keeps stepper values whole and in range while typing", async () => {
    const change = vi.fn();
    function Demo() {
      const [value, set] = useState(1);
      return (
        <UI.StepperField
          label="People"
          value={value}
          max={20}
          onChange={(n) => (change(n), set(n))}
        />
      );
    }
    render(<Demo />);
    const input = screen.getByRole<HTMLInputElement>("spinbutton", { name: "People" });
    const less = screen.getByRole<HTMLButtonElement>("button", { name: "Decrease" });
    await userEvent.click(less);
    expect(input.value).toBe("0");
    expect(less.disabled).toBe(true);
    fireEvent.change(input, { target: { value: "" } });
    expect(change).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { value: "99" } });
    expect(change).toHaveBeenLastCalledWith(20);
    fireEvent.blur(input);
    expect(input.value).toBe("20");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Increase" }).disabled).toBe(true);
  });

  it("uses a label placed elsewhere without repeating the name", () => {
    render(
      <>
        <label htmlFor="count">Tickets</label>
        <UI.StepperField id="count" value={2} onChange={() => {}} />
      </>,
    );
    screen.getByRole("spinbutton", { name: "Tickets" });
  });

  it("toggles a described checkbox", async () => {
    const change = vi.fn();
    render(
      <UI.CheckboxField
        label="Vouchers"
        description="Monthly"
        checked={false}
        onCheckedChange={change}
      />,
    );
    await userEvent.click(screen.getByText("Vouchers"));
    expect(change).toHaveBeenCalledWith(true);
  });

  it("clamps a meter to its range", () => {
    render(<UI.Meter label="Tax" value={70} max={50} reference={25} valueText="70%" />);
    const meter = screen.getByRole("meter", { name: "Tax" });
    expect(meter.getAttribute("aria-valuenow")).toBe("50");
    expect(meter.style.getPropertyValue("--pui-value")).toBe("100");
    expect(within(meter).queryByText("70%")).toBeNull();
    expect(meter.querySelector<HTMLElement>(".pui-meter-mark")!.style.left).toBe("50%");
  });
});

describe("result panel", () => {
  it("pairs its facts with labels and keeps the engraving share in range", () => {
    const { container, rerender } = render(
      <UI.ResultPanel
        label="Net pay"
        value="4.200 lei"
        context="Per month"
        action={<button>Print</button>}
        share={0.6}
        className="wide"
      >
        <UI.ResultFact label="Employer cost" value="7.150 lei" />
      </UI.ResultPanel>,
    );
    const panel = container.querySelector<HTMLElement>("[data-slot=result-panel]")!;
    const share = () => panel.style.getPropertyValue("--pui-share");
    expect(panel.className).toBe("pui-result wide");
    expect(panel.querySelector("strong")?.textContent).toBe("4.200 lei");
    expect(texts(panel.querySelectorAll("dt,dd"))).toEqual(["Employer cost", "7.150 lei"]);
    expect(screen.getByRole("button", { name: "Print" })).toBeTruthy();
    expect(share()).toBe("0.6");
    for (const [given, used] of [[4, "1"], [-1, "0"], [NaN, "0"]] as const) {
      rerender(<UI.ResultPanel label="Net pay" value="0" share={given} />);
      expect(share()).toBe(used);
    }
    expect(panel.querySelector("dl")).toBeNull();
  });
});
