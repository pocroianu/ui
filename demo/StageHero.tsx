import { useState } from "react";
import * as UI from "../src/index.js";

const formatRon = (value: number) =>
  UI.formatCurrency(Math.round(value), "RON", "ro-RO", {
    maximumFractionDigits: 0,
  });

/** One working calculator. Every part of it comes from the library. */
export function StageHero() {
  const [gross, setGross] = useState(12000);
  const [period, setPeriod] = useState<"month" | "year">("month");

  const total = gross * (period === "year" ? 12 : 1);
  const cas = total * 0.25;
  const cass = total * 0.1;
  const tax = (total - cas - cass) * 0.1;
  const net = total - cas - cass - tax;
  // Turn the engraving across the slider range.
  const turn = (gross - 4000) / 26000;

  return (
    <div className="stage">
      <UI.ResultPanel
        className="stage-result"
        label="Net take-home"
        value={<UI.AnimatedNumber instant value={net} format={formatRon} />}
        context={period === "year" ? "per year, after contributions and tax" : "per month, after contributions and tax"}
        share={turn}
      >
        <UI.ResultFact label="Gross" value={formatRon(total)} />
        <UI.ResultFact label="Withheld" value={formatRon(total - net)} />
        <UI.ResultFact label="You keep" value={UI.formatPercent(net / total, "ro-RO")} />
      </UI.ResultPanel>
      <div className="stage-controls">
        <UI.SegmentedControl
          label="Preview period"
          value={period}
          onChange={setPeriod}
          options={[
            { label: "Monthly", value: "month" },
            { label: "Annual", value: "year" },
          ]}
        />
        <UI.NumberSliderInput
          label="Gross salary"
          value={gross}
          onChange={setGross}
          min={4000}
          max={30000}
          step={500}
          suffix="RON"
          locale="ro-RO"
          presets={[8000, 12000, 18000, 25000]}
        />
      </div>
      <UI.BreakdownBar
        className="stage-breakdown"
        label="Salary distribution"
        locale="ro-RO"
        format={formatRon}
        items={[
          { label: "Net salary", value: net },
          { label: "CAS pension", value: cas },
          { label: "CASS health", value: cass },
          { label: "Income tax", value: tax },
        ]}
      />
    </div>
  );
}
