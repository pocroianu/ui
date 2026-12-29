import { createRoot } from "react-dom/client";
import { useState } from "react";
import * as UI from "../src/index.js";
import "../src/styles/tokens.css";
import "../src/styles/components.css";
import "./demo.css";
const money = (value: number) =>
  UI.formatCurrency(value, "RON", "en-US", { maximumFractionDigits: 0 });
function Planner() {
  const [income, setIncome] = useState(8000);
  const [rate, setRate] = useState(20);
  const [period, setPeriod] = useState<"month" | "year">("month");
  const [saved, save] = useState<number>();
  const total = income * (period === "month" ? 1 : 12);
  const savings = (total * rate) / 100;
  const essentials = total * 0.5;
  const flexible = total - essentials - savings;
  return (
    <UI.AppShell
      header={
        <UI.Header
          brand={
            <span className="brand">
              <svg
                width="30"
                height="30"
                viewBox="0 0 30 30"
                aria-hidden="true"
              >
                <rect width="30" height="30" rx="9" fill="currentColor" />
                <path
                  d="M8 21V15M15 21V11M22 21V7"
                  stroke="var(--pui-on-accent)"
                  strokeWidth="3.5"
                />
              </svg>
              Pocroianu UI
            </span>
          }
          nav={<a href="https://github.com/pocroianu/ui">GitHub ↗</a>}
          actions={<UI.ThemeToggle />}
        />
      }
      footer={
        <UI.Footer>Geani Pocroianu · MIT · Built with @pocroianu/ui</UI.Footer>
      }
    >
      <div className="intro">
        <div>
          <small>COMPONENT PLAYGROUND</small>
          <h1>Budget planner</h1>
          <p>
            Set your take-home pay and see what’s left after essentials and
            savings.
          </p>
        </div>
        <UI.SegmentedControl
          label="Display period"
          value={period}
          onChange={setPeriod}
          options={[
            { label: "Monthly", value: "month" },
            { label: "Annual", value: "year" },
          ]}
        />
      </div>
      <UI.MetricStrip>
        <UI.StatCard
          label="Take-home pay"
          value={money(total)}
          context={"Per " + period}
        />
        <UI.StatCard
          label="Savings"
          value={money(savings)}
          tone="positive"
          context={rate + "% of income"}
        />
        <UI.StatCard
          label="Flexible spending"
          value={money(flexible)}
          tone="accent"
          context={50 - rate + "% of income"}
        />
      </UI.MetricStrip>
      <div className="grid">
        <UI.Card
          title="Your inputs"
          action={
            <UI.Button
              onClick={() => {
                setIncome(8000);
                setRate(20);
                setPeriod("month");
              }}
            >
              Reset
            </UI.Button>
          }
        >
          <UI.NumberSliderInput
            label="Monthly income"
            value={income}
            onChange={setIncome}
            min={1000}
            max={30000}
            step={100}
            presets={[5000, 8000, 12000]}
            locale="en-US"
            suffix="RON"
          />
          <hr />
          <UI.NumberSliderInput
            label="Savings target"
            value={rate}
            onChange={setRate}
            min={0}
            max={50}
            suffix="%"
            presets={[10, 20, 30]}
          />
        </UI.Card>
        <UI.Card
          title="Where it goes"
          badge={
            <UI.Badge tone="accent">
              {period === "year" ? "Annual" : "Monthly"}
            </UI.Badge>
          }
          action={
            <UI.Tooltip>
              Essentials are fixed at half your income. Adjust savings to change
              the flexible share.
            </UI.Tooltip>
          }
        >
          <UI.BreakdownBar
            locale="en-US"
            format={money}
            items={[
              { label: "Savings", value: savings },
              { label: "Essentials", value: essentials },
              { label: "Flexible", value: flexible },
            ]}
          />
          <hr />
          <UI.BreakdownList>
            <UI.BreakdownRow label="Income" value={money(total)} />
            <UI.BreakdownRow
              label="Essentials + savings"
              value={money(essentials + savings)}
              emphasis="subtotal"
            />
            <UI.BreakdownRow
              label="Available to spend"
              value={money(flexible)}
              emphasis="total"
            />
          </UI.BreakdownList>
        </UI.Card>
      </div>
      <UI.Card
        title="Compare plans"
        subtitle="Compare annual savings during this session."
        density="roomy"
        action={
          <UI.Button onClick={() => save((income * 12 * rate) / 100)}>
            Save current plan
          </UI.Button>
        }
      >
        {saved === undefined ? (
          <UI.EmptyState title="No saved plan yet">
            Save your first plan, then adjust the inputs above.
          </UI.EmptyState>
        ) : (
          <UI.MetricStrip>
            <UI.StatCard label="Saved plan" value={money(saved)} />
            <UI.StatCard
              label="Annual difference"
              value={money((income * 12 * rate) / 100 - saved)}
              tone={(income * 12 * rate) / 100 < saved ? "warning" : "positive"}
            />
          </UI.MetricStrip>
        )}
      </UI.Card>
    </UI.AppShell>
  );
}
createRoot(document.getElementById("root")!).render(
  <UI.ThemeProvider>
    <Planner />
  </UI.ThemeProvider>,
);
